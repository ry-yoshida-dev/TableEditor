/** The toolbars, their fields, and the bar with the value of the active cell. */
export const toolbarStyles = `
.te-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 4px 8px;
  border-bottom: 1px solid var(--te-line);
  background: var(--te-bar);
}
.te-tool {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 30px;
  padding: 0 7px;
  border: 0;
  border-radius: 5px;
  background: none;
}
.te-tool:hover:not(:disabled) { background: var(--te-hover); }
.te-tool[aria-pressed="true"] { background: var(--te-accent-soft); }
.te-separator { width: 1px; height: 20px; margin: 0 6px; background: var(--te-line); }
.te-letter { font-size: 15px; }
.te-letter-bold { font-weight: 700; }
.te-letter-italic { font-family: Georgia, serif; font-style: italic; }
.te-letter-underline { text-decoration: underline; }
.te-letter-strikethrough { text-decoration: line-through; }
.te-letter-color { margin-bottom: 6px; font-family: Georgia, serif; line-height: 1; }
.te-tool:has(.te-color-mark) .te-icon { height: 17px; margin-bottom: 6px; }
.te-color-mark {
  position: absolute;
  right: 8px;
  bottom: 3px;
  left: 8px;
  height: 4px;
  border-radius: 1px;
  box-shadow: 0 0 0 1px #0003;
}
.te-color-mark-color { background: var(--te-text); }
.te-color-mark-background { background: var(--te-surface); }
.te-font-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 176px;
  height: 30px;
  padding: 0 4px 0 9px;
  border: 1px solid var(--te-control-line);
  border-radius: 5px;
  background: var(--te-surface);
}
.te-number-button { width: 104px; }
.te-font-button span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.te-font-size {
  display: flex;
  height: 30px;
  margin-left: 4px;
  border: 1px solid var(--te-control-line);
  border-radius: 5px;
  background: var(--te-surface);
}
.te-font-size > input { width: 38px; padding: 0 0 0 8px; border: 0; border-radius: 5px; background: none; }
.te-font-size > button { display: flex; align-items: center; padding: 0 3px; border: 0; border-radius: 5px; background: none; }
.te-value-bar { display: flex; border-bottom: 1px solid var(--te-line); }
.te-value-bar :is(input, textarea) { padding: 5px 10px; border: 0; background: none; }
.te-editor .te-value-bar :is(input, textarea):focus-visible { outline-offset: -2px; }
.te-value-bar .te-address { width: 104px; border-right: 1px solid var(--te-line); }
.te-value { flex: 1; height: 30px; overflow: hidden; resize: none; white-space: pre; }
`;
