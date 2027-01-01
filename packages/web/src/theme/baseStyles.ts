/** Theme tokens, which an application may override on the editor, and the layout of the whole. */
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
.te-editor *, .te-editor *::before, .te-editor *::after { box-sizing: border-box; min-width: 0; }
.te-editor :is(button, input, textarea) { color: inherit; font: inherit; }
.te-editor button { cursor: pointer; }
.te-editor button:disabled { opacity: 0.35; cursor: default; }
.te-editor :focus-visible { outline: 2px solid var(--te-accent); outline-offset: 1px; }
.te-icon {
  flex: none;
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.te-icon-filled { fill: #cfdcec; }
.te-icon-tint { fill: #a9c8ee; stroke: none; }
.te-icon-faint { opacity: 0.35; stroke-dasharray: 1 2.500; }
.te-icon-accent { stroke: var(--te-accent); stroke-width: 2; }
.te-icon-danger { stroke: var(--te-danger); stroke-width: 2; }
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
