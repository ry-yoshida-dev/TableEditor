/** Letters and fields in the toolbars, and the bar with the value of the active cell. */
export const toolbarStyles = `
.te-letter { font-size: 15px; }
.te-letter-bold { font-weight: 700; }
.te-letter-italic { font-family: Georgia, serif; font-style: italic; }
.te-letter-underline { text-decoration: underline; }
.te-letter-strikethrough { text-decoration: line-through; }
.te-letter-color { margin-bottom: 6px; font-family: Georgia, serif; line-height: 1; }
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
