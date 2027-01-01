/** Theme tokens, which an application may override on the editor, handed on to the shared controls, and the layout of the whole. */
export const baseStyles = `
.te-editor {
  --te-font: "Yu Gothic UI", "Hiragino Sans", "Noto Sans JP", Meiryo, sans-serif;
  --te-text: #191919;
  --te-text-muted: #62666b;
  --te-line: #dcdfe3;
  --te-cell-line: #e5e7ea;
  --te-control-line: #c6cbd1;
  --te-surface: #fff;
  --te-bar: #f5f6f7;
  --te-hover: #e1e5ea;
  --te-accent: #1b64be;
  --te-accent-soft: #d3e2f6;
  --te-accent-faint: #e6effb;
  --te-freeze-line: #8b939c;
  --te-danger: #c5302b;
  --sc-font: var(--te-font);
  --sc-text: var(--te-text);
  --sc-text-muted: var(--te-text-muted);
  --sc-line: var(--te-line);
  --sc-control-line: var(--te-control-line);
  --sc-surface: var(--te-surface);
  --sc-bar: var(--te-bar);
  --sc-hover: var(--te-hover);
  --sc-accent: var(--te-accent);
  --sc-accent-soft: var(--te-accent-soft);
  --sc-accent-faint: var(--te-accent-faint);
  --sc-danger: var(--te-danger);
  position: relative;
  display: grid;
  grid-template-rows: auto auto auto minmax(0, 1fr) auto;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--te-surface);
  color: var(--te-text);
  color-scheme: light;
  font: 13px/1.5 var(--te-font);
}
:where(.te-editor) *, :where(.te-editor) *::before, :where(.te-editor) *::after { box-sizing: border-box; min-width: 0; }
.te-editor :is(button, input, textarea) { color: inherit; font: inherit; }
.te-editor button { cursor: pointer; }
.te-editor button:disabled { opacity: 0.35; cursor: default; }
.te-editor :focus-visible { outline: 2px solid var(--te-accent); outline-offset: 1px; }
.te-drop {
  position: absolute;
  inset: 10px;
  z-index: 5;
  display: grid;
  place-items: center;
  border: 3px dashed var(--te-accent);
  background: #e6effbe0;
  font-size: 20px;
  pointer-events: none;
}
`;
