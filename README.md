# TableEditor

## Overview

TableEditor is a spreadsheet-like table editor for React applications: entering values with the keyboard or an input
method, copying to and from other spreadsheets, filling, sorting, finding and replacing, several sheets, frozen rows and
columns, and undo. Each cell has its font, colors, borders, alignment and number format. It reads CSV and TSV files, in
UTF-8 or Shift_JIS, saves CSV files, and stays responsive with tens of thousands of rows. It does not calculate formulas.

| Package | Role |
|---------|------|
| [packages/core](packages/core) | Workbooks, cells, and the editing session, without a user interface |
| [packages/web](packages/web) | React `TableEditor` showing a session |
| [examples/web](examples/web) | Demo page |
| [e2e](e2e) | Tests driving the demo page in a browser |

## Installation

The npm packages are attached to each GitHub release as tarballs and are not on the npm registry. Pin both to the same
release under `overrides` so that the dependency of `@table-editor/web` on `@table-editor/core` resolves to the release:

```json
{
  "dependencies": {
    "@table-editor/core": "https://github.com/ry-yoshida-dev/TableEditor/releases/download/v0.1.1/table-editor-core-0.1.1.tgz",
    "@table-editor/web": "https://github.com/ry-yoshida-dev/TableEditor/releases/download/v0.1.1/table-editor-web-0.1.1.tgz"
  },
  "overrides": {
    "@table-editor/core": "$@table-editor/core"
  }
}
```

## Usage

The editor fills the element it is in:

```tsx
import { createWorkbook } from "@table-editor/core";
import { TableEditor, useTableSession } from "@table-editor/web";

function Sales() {
  const session = useTableSession(() => createWorkbook("Sales", [["month", "sales"], [1, 120]]));
  return (
    <div style={{ height: 480 }}>
      <TableEditor session={session} language="en" />
    </div>
  );
}
```

Any other part of the application can follow and change the same session; see [packages/web](packages/web).

## Development

```bash
npm install
npm run build
npm run dev --workspace examples/web
```

`npm run e2e` runs the browser tests once Chromium is installed with `npx playwright install chromium` from `e2e`, or in
an installed browser with `E2E_BROWSER_CHANNEL=msedge`. Pushing a tag `vX.Y.Z` on a commit of `main` whose version every
package carries publishes the tarballs as a release.
