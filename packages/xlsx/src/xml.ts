/** Element of an XML document, with its names as written but without namespace prefixes on elements. */
export interface XmlElement {
  readonly name: string;
  readonly attributes: Readonly<Partial<Record<string, string>>>;
  readonly children: readonly XmlElement[];
  /** Text directly inside. */
  readonly text: string;
}

interface OpenElement extends XmlElement {
  readonly children: XmlElement[];
  text: string;
}

const MARKUP_PATTERN =
  /<(\/?)([^\s/>!?]+)((?:\s+[^\s=>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[?!][^>]*>/g;
const ATTRIBUTE_PATTERN = /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const ENTITIES: Readonly<Partial<Record<string, string>>> = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
const NO_ATTRIBUTES: XmlElement["attributes"] = {};

/** Root element of a document. Entities a document defines itself are not expanded. */
export function parseXml(source: string): XmlElement {
  const root: OpenElement = { name: "", attributes: NO_ATTRIBUTES, children: [], text: "" };
  const open: OpenElement[] = [root];
  let position = 0;
  for (const match of source.matchAll(MARKUP_PATTERN)) {
    const current = open.at(-1) ?? root;
    const [markup, closing, name, attributes = "", isEmpty, data] = match;
    if (match.index > position) {
      current.text += decodeEntities(source.slice(position, match.index));
    }
    position = match.index + markup.length;
    current.text += data ?? "";
    if (name === undefined) {
      continue;
    }
    if (closing === "/") {
      open.pop();
      continue;
    }
    const element: OpenElement = { name: withoutPrefix(name), attributes: parseAttributes(attributes), children: [], text: "" };
    current.children.push(element);
    if (isEmpty !== "/") {
      open.push(element);
    }
  }
  return root.children[0] ?? root;
}

/** First child of a name. */
export function findChild(element: XmlElement | undefined, name: string): XmlElement | undefined {
  return element?.children.find((child) => child.name === name);
}

/** Children of the first child of a name, such as the fonts in `fonts`. */
export function listChildren(element: XmlElement | undefined, name: string): readonly XmlElement[] {
  return findChild(element, name)?.children ?? [];
}

/** Number in an attribute, or null when there is none. */
export function readNumber(element: XmlElement | undefined, attribute: string): number | null {
  const text = element?.attributes[attribute];
  const number = text === undefined || text === "" ? Number.NaN : Number(text);
  return Number.isFinite(number) ? number : null;
}

/** Whether an attribute is set to true. */
export function readFlag(element: XmlElement | undefined, attribute: string): boolean {
  return /^(?:1|true|on)$/.test(element?.attributes[attribute] ?? "");
}

/** Text safe inside elements and attributes. */
export function escapeXml(text: string): string {
  return text.replace(
    /[&<>"]/g,
    (character) => `&${character === "&" ? "amp" : character === "<" ? "lt" : character === ">" ? "gt" : "quot"};`,
  );
}

function withoutPrefix(name: string): string {
  return name.slice(name.indexOf(":") + 1);
}

function parseAttributes(source: string): XmlElement["attributes"] {
  return source === ""
    ? NO_ATTRIBUTES
    : Object.fromEntries(
        Array.from(source.matchAll(ATTRIBUTE_PATTERN), ([, name = "", quoted, apostrophed]) => [
          name,
          decodeEntities(quoted ?? apostrophed ?? ""),
        ]),
      );
}

function decodeEntities(text: string): string {
  return text.includes("&")
    ? text.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (entity, hex?: string, decimal?: string, name?: string) => {
        if (name !== undefined) {
          return ENTITIES[name] ?? entity;
        }
        const code = hex === undefined ? Number(decimal) : Number.parseInt(hex, 16);
        return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
      })
    : text;
}
