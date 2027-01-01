/** The panel to find and replace. */
export const searchStyles = `
.te-search {
  position: absolute;
  top: 34px;
  right: 22px;
  z-index: 5;
  display: grid;
  gap: 6px;
  width: 400px;
  max-width: calc(100% - 30px);
  padding: 8px;
  border: 1px solid var(--te-control-line);
  border-radius: 7px;
  background: var(--te-surface);
  box-shadow: 0 5px 20px #0003;
}
.te-search-row { display: flex; align-items: center; gap: 4px; }
.te-search-row > input { flex: 1; height: 30px; padding: 0 9px; border: 1px solid var(--te-control-line); border-radius: 5px; }
.te-search-row > button:not(.sc-tool) {
  display: flex;
  flex: none;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--te-control-line);
  border-radius: 5px;
  background: none;
}
.te-search-row > button:not(.sc-tool):hover:not(:disabled) { background: var(--te-hover); }
.te-search-row label { display: flex; align-items: center; gap: 5px; margin: 0 10px 0 3px; }
.te-search-count { flex: none; width: 82px; color: var(--te-text-muted); font-size: 12px; text-align: center; white-space: nowrap; }
`;
