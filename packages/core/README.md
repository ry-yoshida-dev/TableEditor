# @table-editor/core

## Overview

Workbooks of TableEditor and the operations on them, as plain immutable data, and `TableSession`, which adds a selection,
text entry and undo. It works wherever JavaScript runs.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Sources; [src/index.ts](src/index.ts) is the public API |
| [test](test/README.md) | Unit tests |
| [package.json](package.json) | Package metadata and scripts |
| [tsconfig.json](tsconfig.json) | TypeScript settings for type checking |
| [tsconfig.build.json](tsconfig.build.json) | TypeScript settings for building `dist` |
| [LICENSE](LICENSE) | The repository's license, shipped in the package |

## Examples

```ts
const session = new TableSession(createWorkbook("Sales", [["month", "sales"], [1, 120]]));
session.selectRange({ top: 0, left: 0, bottom: 0, right: 1 });
session.format({ bold: true });
session.undo();
```

Keep data that refers to cells, such as the range of a chart, in place when rows or columns are inserted:

```ts
session.onStructureEdit((sheetId, edit) => {
  range = range && moveRange(range, edit);
});
```
