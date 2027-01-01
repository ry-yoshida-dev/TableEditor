/** The tabs of the sheets and the text beside them. */
export const statusStyles = `
.te-status {
  display: flex;
  flex: none;
  align-items: center;
  min-height: 31px;
  border-top: 1px solid var(--te-line);
  background: var(--te-bar);
  color: var(--te-text-muted);
  font-size: 12px;
}
.te-tabs { display: flex; flex: 0 1 auto; align-self: stretch; overflow-x: auto; scrollbar-width: none; touch-action: none; }
.te-tabs button {
  flex: none;
  padding: 0 16px;
  border: 0;
  border-right: 1px solid var(--te-line);
  background: none;
  font-size: 13px;
  white-space: nowrap;
}
.te-tabs button:hover { background: var(--te-hover); }
.te-tabs button:focus-visible { outline-offset: -2px; }
.te-tabs button[aria-selected="true"] {
  background: var(--te-surface);
  box-shadow: inset 0 -3px var(--te-accent);
  color: var(--te-accent);
  font-weight: 600;
}
.te-tabs button[data-dragged="true"] { background: var(--te-accent-soft); }
.te-editor .te-sheet-name {
  flex: none;
  padding: 0 10px;
  border: 0;
  outline: 2px solid var(--te-accent);
  outline-offset: -2px;
  font-size: 13px;
}
.te-editor .te-sheet-name[aria-invalid="true"] { outline-color: var(--te-danger); }
.te-notice { margin-left: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.te-summary { display: flex; flex: none; gap: 12px; margin-left: auto; padding: 0 12px; color: var(--te-text); white-space: nowrap; }
`;
