import { ToolButton } from "@style-controls/web";
import { type SearchQuery, searchTable, toPlainTable } from "@table-editor/core";
import { type KeyboardEvent, type ReactElement, useEffect, useMemo, useRef, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

export interface SearchPanelProps {
  /** Changes each time the panel is asked for, which puts the keyboard into it. */
  readonly request: number;
  readonly onClose: () => void;
}

/** Finding and replacing text in the active sheet, beside the cells; only finding where nothing can be changed. */
export function SearchPanel({ request, onClose }: SearchPanelProps): ReactElement {
  const { session, labels, isReadOnly } = useEditor();
  const textRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState<SearchQuery>({ text: "", isCaseSensitive: false, isWholeCell: false });
  const [replacement, setReplacement] = useState("");
  const sheet = session.getActiveSheet();
  const found = useMemo(() => searchTable(toPlainTable(sheet), query), [sheet, query]);
  const active = session.getActiveCell();
  const position = found.findIndex(({ row, column }) => row === active.row && column === active.column);
  const hasNone = found.length === 0;

  useEffect(() => {
    textRef.current?.focus();
    textRef.current?.select();
  }, [request]);

  // A button loses the focus when nothing is left to replace.
  const replace = (): void => {
    session.replaceNext(query, replacement);
    if (found.length <= 1) {
      textRef.current?.focus();
    }
  };
  const replaceAll = (): void => {
    session.replaceAll(query, replacement);
    textRef.current?.focus();
  };
  const runOnEnter = (event: KeyboardEvent, command: (isBackward: boolean) => void): void => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      command(event.shiftKey);
    }
  };
  return (
    <div
      className="te-search"
      role="search"
      aria-label={labels.search}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          onClose();
        } else if ((event.ctrlKey || event.metaKey) && /^[fh]$/i.test(event.key)) {
          event.preventDefault();
          textRef.current?.select();
        }
      }}
    >
      <div className="te-search-row">
        <input
          ref={textRef}
          aria-label={labels.searchText}
          placeholder={labels.searchText}
          autoComplete="off"
          value={query.text}
          onChange={({ currentTarget }) => setQuery({ ...query, text: currentTarget.value })}
          onKeyDown={(event) => runOnEnter(event, (isBackward) => session.findNext(query, isBackward ? -1 : 1))}
        />
        <span className="te-search-count" aria-live="polite">
          {query.text !== "" &&
            (hasNone ? labels.describeNotice({ kind: "notFound" }) : labels.matchCount(position < 0 ? null : position + 1, found.length))}
        </span>
        <ToolButton label={labels.previousMatch} shortcut="Shift+Enter" isDisabled={hasNone} onClick={() => session.findNext(query, -1)}>
          <Icon name="chevronUp" />
        </ToolButton>
        <ToolButton label={labels.nextMatch} shortcut="Enter" isDisabled={hasNone} onClick={() => session.findNext(query)}>
          <Icon name="chevronDown" />
        </ToolButton>
        <ToolButton label={labels.close} shortcut="Esc" onClick={onClose}>
          <Icon name="close" />
        </ToolButton>
      </div>
      {!isReadOnly && (
        <div className="te-search-row">
          <input
            aria-label={labels.replacement}
            placeholder={labels.replacement}
            autoComplete="off"
            value={replacement}
            onChange={({ currentTarget }) => setReplacement(currentTarget.value)}
            onKeyDown={(event) => runOnEnter(event, replace)}
          />
          <button type="button" disabled={hasNone} onClick={replace}>
            <Icon name="replace" />
            {labels.replaceNext}
          </button>
          <button type="button" disabled={hasNone} onClick={replaceAll}>
            <Icon name="replaceAll" />
            {labels.replaceAll}
          </button>
        </div>
      )}
      <div className="te-search-row">
        {(["isCaseSensitive", "isWholeCell"] as const).map((option) => (
          <label key={option}>
            <input
              type="checkbox"
              checked={query[option]}
              onChange={({ currentTarget }) => setQuery({ ...query, [option]: currentTarget.checked })}
            />
            {labels[option]}
          </label>
        ))}
      </div>
    </div>
  );
}
