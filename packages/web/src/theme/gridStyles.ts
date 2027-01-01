/** The cells, their heads, the selection, and the field over the active cell. */
export const gridStyles = `
.te-main { position: relative; display: grid; flex: 1; min-height: 0; grid-template: minmax(0, 1fr) / minmax(0, 1fr); }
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
  background: var(--te-bar);
  text-align: center;
  cursor: default;
}
.te-column-heads .te-head { height: 26px; line-height: 25px; }
.te-row-heads .te-head { width: 48px; }
.te-head[data-selected="true"] { background: var(--te-accent-soft); color: var(--te-text); font-weight: 600; }
.te-resizer { position: absolute; z-index: 1; }
.te-column-heads .te-resizer { top: 0; right: -4px; width: 8px; height: 100%; cursor: col-resize; }
.te-row-heads .te-resizer { bottom: -4px; left: 0; width: 100%; height: 8px; cursor: row-resize; }
.te-frozen-heads { position: absolute; top: 0; left: 0; z-index: 2; }
.te-column-heads .te-frozen-heads { height: 100%; box-shadow: 1px 0 var(--te-freeze-line); }
.te-row-heads .te-frozen-heads { width: 100%; box-shadow: 0 1px var(--te-freeze-line); }
.te-body { position: relative; overflow: auto; cursor: cell; }
.te-canvas { position: relative; font-size: 10pt; }
.te-cell {
  position: absolute;
  height: 26px;
  padding: 0 6px;
  overflow: hidden;
  border-right: 1px solid var(--te-cell-line);
  border-bottom: 1px solid var(--te-cell-line);
  align-content: safe center;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: pre;
}
.te-number { text-align: right; }
.te-measured { height: auto; visibility: hidden; }
.te-border { position: absolute; pointer-events: none; }
.te-pane { position: sticky; z-index: 2; width: 0; height: 0; }
.te-pane-rows { top: 0; }
.te-pane-columns { left: 0; }
.te-pane-corner { top: 0; left: 0; z-index: 3; }
.te-pane-cells { position: relative; overflow: clip; background: var(--te-surface); }
.te-pane-rows .te-pane-cells { box-shadow: 0 1px var(--te-freeze-line); }
.te-pane-columns .te-pane-cells { box-shadow: 1px 0 var(--te-freeze-line); }
.te-pane-corner .te-pane-cells { box-shadow: 1px 0 var(--te-freeze-line), 0 1px var(--te-freeze-line); }
.te-grid[data-painting="true"] :is(.te-body, .te-head) { cursor: copy; }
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
  padding: 0 6px;
  overflow: hidden;
  border: 0;
  outline: 0;
  font-size: 10pt;
  line-height: 1.5;
  opacity: 0;
  pointer-events: none;
  resize: none;
  white-space: pre;
}
.te-cell-input[data-editing="true"] {
  z-index: 4;
  background-color: var(--te-surface);
  box-shadow: 0 0 0 2px var(--te-accent), 0 3px 10px #0003;
  opacity: 1;
  pointer-events: auto;
}
`;
