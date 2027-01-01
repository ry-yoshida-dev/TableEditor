/** Content of the popups: fonts, number formats and borders. */
export const popupStyles = `
.te-fonts { display: flex; flex-direction: column; width: 280px; max-width: 100%; }
.te-fonts > input { margin: 1px 1px 5px; padding: 5px 9px; border: 1px solid var(--te-control-line); border-radius: 5px; }
.te-font-list { height: min(330px, 50vh); overflow: auto; font-size: 14px; }
.te-font-list h3 { margin: 8px 10px 2px; color: var(--te-text-muted); font-size: 11px; font-weight: 600; }
.te-font-list p { margin: 12px 10px; color: var(--te-text-muted); }
.te-font-list small { margin-left: auto; color: var(--te-text-muted); font-size: 12px; }
.sc-popup .te-font-add { margin-top: 4px; padding-top: 8px; border-top: 1px solid var(--te-line); border-radius: 0; }
.te-borders { width: 264px; }
.te-borders h3 { margin: 8px 6px 2px; color: var(--te-text-muted); font-size: 11px; font-weight: 600; }
.te-border-placements { display: grid; grid-template-columns: repeat(8, 1fr); }
.sc-popup .te-border-placements button { justify-content: center; min-width: 0; padding: 0; }
.te-border-color { padding: 2px 4px 4px; }
.sc-popup .te-number-choice { min-width: 220px; }
.te-number-choice span { margin-left: auto; padding-left: 16px; color: var(--te-text-muted); }
`;
