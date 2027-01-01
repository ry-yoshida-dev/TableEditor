import { type UnzipFileInfo, unzipSync } from "fflate";

import { XlsxFormatError } from "./XlsxFormatError.js";
import { parseXml, type XmlElement } from "./xml.js";

/** Link from one part of the archive to another. */
export interface PartLink {
  readonly id: string;
  /** Last part of the address telling what it is, such as `worksheet`. */
  readonly kind: string;
  readonly path: string;
}

/** Parts of a workbook file. */
export interface PackageParts {
  /** XML of a part, or undefined when the file has none. */
  readonly readPart: (path: string) => XmlElement | undefined;
  readonly listLinks: (path: string) => readonly PartLink[];
}

/** Most bytes the parts may have together, as a small archive can hold far more than memory takes. */
const SIZE_LIMIT = 512 * 1024 * 1024;

/**
 * Open the archive a workbook is in.
 *
 * @throws {XlsxFormatError} If it is not one, or too large.
 */
export function openPackage(bytes: Uint8Array): PackageParts {
  const files = unpack(bytes);
  const readPart = (path: string): XmlElement | undefined => {
    const file = files[path];
    return file === undefined ? undefined : parseXml(decode(file));
  };
  const listLinks = (path: string): readonly PartLink[] => {
    const slash = path.lastIndexOf("/") + 1;
    const links = readPart(`${path.slice(0, slash)}_rels/${path.slice(slash)}.rels`);
    return (links?.children ?? []).map(({ attributes }) => ({
      id: attributes["Id"] ?? "",
      kind: attributes["Type"]?.split("/").at(-1) ?? "",
      path: resolvePath(path.slice(0, slash), attributes["Target"] ?? ""),
    }));
  };
  return { readPart, listLinks };
}

function unpack(bytes: Uint8Array): Readonly<Partial<Record<string, Uint8Array>>> {
  let size = 0;
  const filter = ({ name, originalSize }: UnzipFileInfo): boolean => {
    const isRead = /\.(?:xml|rels)$/i.test(name) && !/^customXml\//.test(name);
    size += isRead ? originalSize : 0;
    if (size > SIZE_LIMIT) {
      throw new XlsxFormatError("it is too large");
    }
    return isRead;
  };
  try {
    return unzipSync(bytes, { filter });
  } catch (error: unknown) {
    throw error instanceof XlsxFormatError ? error : new XlsxFormatError("it is not an intact archive", { cause: error });
  }
}

function decode(file: Uint8Array): string {
  const isWide = (file[0] === 0xff && file[1] === 0xfe) || (file[0] === 0xfe && file[1] === 0xff);
  return new TextDecoder(isWide ? (file[0] === 0xff ? "utf-16le" : "utf-16be") : "utf-8").decode(file);
}

function resolvePath(folder: string, target: string): string {
  const segments = target.startsWith("/") ? [] : folder.split("/").slice(0, -1);
  for (const segment of target.replace(/^\//, "").split("/")) {
    if (segment === "..") {
      segments.pop();
    } else if (segment !== ".") {
      segments.push(segment);
    }
  }
  return segments.join("/");
}
