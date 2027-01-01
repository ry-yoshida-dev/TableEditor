import { ColorPickerLanguage, ColorPickerStyles } from "@color-picker/web";
import { ControlStyles, type PopupAnchor } from "@style-controls/web";
import type { TableSession } from "@table-editor/core";
import { type CSSProperties, type DragEvent, type ReactElement, useCallback, useMemo, useRef, useState } from "react";

import { EditorContext, type EditorContextValue } from "@/behaviors/EditorContext.js";
import { openFile } from "@/behaviors/files.js";
import { type AddFont, useFonts } from "@/behaviors/useFonts.js";
import { useTableSnapshot } from "@/behaviors/useTableSnapshot.js";
import type { FontChoice } from "@/domain/FontChoice.js";
import type { EditorLabels } from "@/domain/labels/EditorLabels.js";
import { detectLanguage, getLabels, type Language } from "@/domain/labels/Language.js";
import { CellMenu } from "@/features/grid/CellMenu.js";
import { Grid } from "@/features/grid/Grid.js";
import { ValueBar } from "@/features/grid/ValueBar.js";
import { SearchPanel } from "@/features/search/SearchPanel.js";
import { SheetTabs } from "@/features/sheets/SheetTabs.js";
import { FormatToolbar } from "@/features/toolbar/FormatToolbar.js";
import { TableToolbar } from "@/features/toolbar/TableToolbar.js";
import { EditorStyles } from "@/theme/EditorStyles.js";

import { StatusText } from "./StatusText.js";

export interface TableEditorProps {
  /** Workbook being edited; other parts of the application can follow and change the same session. */
  readonly session: TableSession;
  /** Language of the text; that of the browser when omitted. */
  readonly language?: Language;
  /** Texts to use in place of those of the language. */
  readonly labels?: Partial<EditorLabels>;
  /** Fonts to offer, which the page must have loaded; well-known fonts of the computer when omitted. */
  readonly fonts?: readonly FontChoice[];
  /** Adds a font file to `fonts`. When omitted, an added font lasts until the page is closed. */
  readonly onAddFont?: AddFont;
  /** Shows the workbook without letting it be changed. The application can still change the session. */
  readonly isReadOnly?: boolean;
  /** Whether there are the tools above the grid; true when omitted. */
  readonly hasToolbars?: boolean;
  /** Whether there is the bar with the address and the value of the active cell; true when omitted. */
  readonly hasValueBar?: boolean;
  /** Whether there is the bar with the tabs of the sheets, messages and totals; true when omitted. */
  readonly hasStatusBar?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** Spreadsheet-like editor of a workbook, filling the element it is in. */
export function TableEditor({
  session,
  language,
  labels,
  fonts,
  onAddFont,
  isReadOnly = false,
  hasToolbars = true,
  hasValueBar = true,
  hasStatusBar = true,
  className,
  style,
}: TableEditorProps): ReactElement {
  const snapshot = useTableSnapshot(session);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [menuAnchor, setMenuAnchor] = useState<PopupAnchor | null>(null);
  /** How often the panel was asked for since it was closed; 0 while it is closed. */
  const [searchRequest, setSearchRequest] = useState(0);
  const [isDropping, setIsDropping] = useState(false);
  const fontsHandle = useFonts(fonts, onAddFont);

  const focusGrid = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);
  const openSearch = useCallback(() => {
    session.commitDraft();
    setSearchRequest((request) => request + 1);
  }, [session]);
  const closeSearch = useCallback(() => {
    setSearchRequest(0);
    focusGrid();
  }, [focusGrid]);
  const closeMenu = useCallback(() => {
    setMenuAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const shownLanguage = language ?? detectLanguage(navigator.language);
  const texts = useMemo(() => ({ ...getLabels(shownLanguage), ...labels }), [shownLanguage, labels]);
  const editor: EditorContextValue = useMemo(
    () => ({ session, snapshot, labels: texts, isReadOnly, focusGrid, openSearch }),
    [session, snapshot, texts, isReadOnly, focusGrid, openSearch],
  );

  const open = async (file: File): Promise<void> => {
    await openFile(session, file);
    focusGrid();
  };
  const handleDrag = (event: DragEvent): void => {
    if (!isReadOnly && event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      setIsDropping(true);
    }
  };
  const handleLeave = ({ currentTarget, relatedTarget }: DragEvent): void => {
    if (!(relatedTarget instanceof Node) || !currentTarget.contains(relatedTarget)) {
      setIsDropping(false);
    }
  };
  const handleDrop = (event: DragEvent): void => {
    if (isReadOnly) {
      return;
    }
    event.preventDefault();
    setIsDropping(false);
    const file = event.dataTransfer.files[0];
    if (file !== undefined) {
      void open(file);
    }
  };

  return (
    <EditorContext value={editor}>
      <ControlStyles />
      <ColorPickerStyles />
      <EditorStyles />
      <div
        className={`te-editor sc-scope ${className ?? ""}`}
        style={style}
        onDragOver={handleDrag}
        onDragLeave={handleLeave}
        onDrop={handleDrop}
      >
        {hasToolbars && <TableToolbar onOpenFile={(file) => void open(file)} />}
        {hasToolbars && !isReadOnly && (
          <ColorPickerLanguage language={shownLanguage}>
            <FormatToolbar fonts={fontsHandle} />
          </ColorPickerLanguage>
        )}
        {hasValueBar && <ValueBar />}
        <div className="te-main">
          <Grid inputRef={inputRef} onOpenMenu={setMenuAnchor} />
          {searchRequest > 0 && <SearchPanel request={searchRequest} onClose={closeSearch} />}
        </div>
        {hasStatusBar && (
          <div className="te-status">
            <SheetTabs />
            <StatusText />
          </div>
        )}
        {menuAnchor !== null && <CellMenu anchor={menuAnchor} onClose={closeMenu} />}
        {isDropping && <div className="te-drop">{texts.dropFile}</div>}
      </div>
    </EditorContext>
  );
}
