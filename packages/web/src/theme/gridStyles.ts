/** The cells, their heads, the selection, and the field over the active cell. */
export const gridStyles = `
.te-grid {
  display: grid;
  grid-template: 26px minmax(0, 1fr) / 48px minmax(0, 1fr);
  user-select: none;
  -webkit-user-select: none;
}
.te-corner { border: 0; border-right: 1px solid var(--te-line); border-bottom: 1px solid var(--te-line); background: var(--te-bar); }
.te-heads { position: relative; overflow: hidden; background: var(--te-bar); color: var(--te-text-muted); touch-action: none; }
.te-head {
  position: absolute;
  border-right: 1px solid var(--te-line);
  border-bottom: 1px solid var(--te-line);
  text-align: center;
  cursor: default;
}
.te-column-heads .te-head { height: 26px; line-height: 25px; }
.te-row-heads .te-head { width: 48px; }
.te-head[data-selected="true"] { background: var(--te-accent-soft); color: var(--te-text); font-weight: 600; }
.te-resizer { position: absolute; top: 0; right: -4px; z-index: 1; width: 8px; height: 100%; cursor: col-resize; }
.te-body { position: relative; overflow: auto; cursor: cell; }
.te-canvas { position: relative; font-size: 10pt; }
.te-cell {
  position: absolute;
  height: 26px;
  padding: 0 6px;
  overflow: hidden;
  border-right: 1px solid var(--te-cell-line);
  border-bottom: 1px solid var(--te-cell-line);
  line-height: 25px;
  text-overflow: ellipsis;
  white-space: pre;
}
.te-number { text-align: right; }
.te-outline { position: absolute; pointer-events: none; }
.te-outline-selection {
  border: 2px solid var(--te-accent);
  background: color-mix(in srgb, var(--te-accent) 12%, transparent);
}
.te-outline-active { box-shadow: inset 0 0 0 1px var(--te-accent); }
.te-outline-fill { border: 1px dashed var(--te-accent); background: color-mix(in srgb, var(--te-accent) 6%, transparent); }
.te-fill-handle {
  position: absolute;
  right: -5px;
  bottom: -5px;
  width: 9px;
  height: 9px;
  border: 1px solid var(--te-surface);
  background: var(--te-accent);
  cursor: crosshair;
  pointer-events: auto;
}
.te-fill-handle::after { content: ""; position: absolute; inset: -5px; }
.te-editor .te-cell-input {
  position: absolute;
  margin: 0;
  padding: 3px 6px;
  overflow: hidden;
  border: 0;
  outline: 0;
  font-size: 10pt;
  opacity: 0;
  pointer-events: none;
  resize: none;
  white-space: pre;
}
.te-cell-input[data-editing="true"] {
  z-index: 3;
  background-color: var(--te-surface);
  box-shadow: 0 0 0 2px var(--te-accent), 0 3px 10px #0003;
  opacity: 1;
  pointer-events: auto;
}
`;
