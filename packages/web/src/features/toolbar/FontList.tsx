import { Fragment, type ReactElement, useEffect, useRef, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import { type FontChoice, type FontGroup, searchFonts } from "@/domain/FontChoice.js";

export interface FontListProps {
  readonly fonts: readonly FontChoice[];
  readonly family: string | null;
  /** Called with the family of the chosen font, or null for the default. */
  readonly onSelect: (family: string | null) => void;
  readonly onAddFile: (file: File) => void;
}

const GROUPS: readonly FontGroup[] = ["added", "japanese", "latin"];
const SAMPLES: Readonly<Record<FontGroup, string>> = { added: "あア亜 Aa", japanese: "あア亜 Aa", latin: "Aa 123" };

/** Fonts with a sample of each, a search, and a button to add a font file. */
export function FontList({ fonts, family, onSelect, onAddFile }: FontListProps): ReactElement {
  const { labels } = useEditor();
  const [searched, setSearched] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const currentRef = useRef<HTMLButtonElement>(null);
  const found = searchFonts(fonts, searched);

  useEffect(() => {
    searchRef.current?.focus();
    currentRef.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div className="te-fonts">
      <input
        ref={searchRef}
        placeholder={labels.searchFonts}
        aria-label={labels.searchFonts}
        autoComplete="off"
        value={searched}
        onChange={({ currentTarget }) => setSearched(currentTarget.value)}
        onKeyDown={(event) => {
          const first = found[0];
          if (event.key === "Enter" && !event.nativeEvent.isComposing && searched.trim() !== "" && first !== undefined) {
            event.preventDefault();
            onSelect(first.family);
          }
        }}
      />
      <div className="te-font-list">
        {searched.trim() === "" && (
          <button type="button" aria-pressed={family === null} onClick={() => onSelect(null)}>
            {labels.defaultFont}
          </button>
        )}
        {found.length === 0 && <p>{labels.noFonts}</p>}
        {GROUPS.map((group) => {
          const members = found.filter((font) => font.group === group);
          return (
            members.length > 0 && (
              <Fragment key={group}>
                <h3>{labels.fontGroups[group]}</h3>
                {members.map((font) => (
                  <button
                    key={font.family}
                    ref={font.family === family ? currentRef : undefined}
                    type="button"
                    aria-pressed={font.family === family}
                    style={{ fontFamily: JSON.stringify(font.family) }}
                    onClick={() => onSelect(font.family)}
                  >
                    {font.label ?? font.family}
                    <small>{SAMPLES[group]}</small>
                  </button>
                ))}
              </Fragment>
            )
          );
        })}
      </div>
      <button type="button" className="te-font-add" onClick={() => fileRef.current?.click()}>
        <Icon name="plus" />
        {labels.addFont}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".ttf,.otf,.woff,.woff2"
        hidden
        onChange={({ currentTarget }) => {
          const file = currentTarget.files?.[0];
          if (file !== undefined) {
            onAddFile(file);
          }
        }}
      />
    </div>
  );
}
