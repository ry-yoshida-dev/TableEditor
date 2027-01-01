/** Popups: menus, the lists of fonts and sizes, and the palette. */
export const popupStyles = `
.te-popup {
  position: fixed;
  inset: auto;
  max-width: calc(100vw - 12px);
  max-height: calc(100vh - 12px);
  margin: 0;
  padding: 5px;
  overflow: auto;
  border: 1px solid var(--te-control-line);
  border-radius: 7px;
  background: var(--te-surface);
  box-shadow: 0 5px 20px #0003;
  color: var(--te-text);
  font-size: 13px;
}
.te-popup button {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 5px 10px;
  border: 0;
  border-radius: 4px;
  background: none;
  text-align: left;
}
.te-popup button:hover:not(:disabled) { background: var(--te-accent-faint); }
.te-popup button[aria-pressed="true"] { background: var(--te-accent-soft); }
.te-editor .te-popup:focus-visible { outline: 0; }
.te-popup button:focus-visible { outline-offset: -2px; }
.te-menu { min-width: 220px; }
.te-menu kbd { margin-left: auto; padding-left: 16px; color: var(--te-text-muted); font: inherit; font-size: 12px; }
.te-menu hr { margin: 4px 0; border: 0; border-top: 1px solid var(--te-line); }
.te-fonts { display: flex; flex-direction: column; width: 280px; max-width: 100%; }
.te-fonts > input { margin: 1px 1px 5px; padding: 5px 9px; border: 1px solid var(--te-control-line); border-radius: 5px; }
.te-font-list { height: min(330px, 50vh); overflow: auto; font-size: 14px; }
.te-font-list h3 { margin: 8px 10px 2px; color: var(--te-text-muted); font-size: 11px; font-weight: 600; }
.te-font-list p { margin: 12px 10px; color: var(--te-text-muted); }
.te-font-list small { margin-left: auto; color: var(--te-text-muted); font-size: 12px; }
.te-popup .te-font-add { margin-top: 4px; padding-top: 8px; border-top: 1px solid var(--te-line); border-radius: 0; }
.te-palette { display: grid; grid-template-columns: repeat(10, 22px); gap: 3px; padding: 6px; }
.te-popup .te-palette button { width: 22px; height: 22px; padding: 0; border: 1px solid #0002; border-radius: 3px; }
.te-popup .te-palette button:hover { outline: 2px solid var(--te-accent); }
.te-popup .te-palette button[aria-pressed="true"] { outline: 2px solid var(--te-text); outline-offset: 1px; }
.te-borders { width: 264px; }
.te-borders h3 { margin: 8px 6px 2px; color: var(--te-text-muted); font-size: 11px; font-weight: 600; }
.te-border-placements { display: grid; grid-template-columns: repeat(8, 1fr); }
.te-popup .te-border-placements button { justify-content: center; min-width: 0; padding: 0; }
.te-border-lines { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; padding: 0 4px; }
.te-popup .te-border-lines button { height: 26px; border: 1px solid var(--te-line); }
.te-border-lines span { width: 100%; }
.te-popup .te-number-choice { min-width: 220px; }
.te-number-choice span { margin-left: auto; padding-left: 16px; color: var(--te-text-muted); }
.te-other-color { display: flex; align-items: center; justify-content: space-between; padding: 4px 10px; }
.te-other-color input { width: 44px; height: 26px; padding: 0; border: 1px solid var(--te-line); background: none; }
`;
