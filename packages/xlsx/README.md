# @table-editor/xlsx

## Overview

Reads and writes Excel workbooks (`.xlsx`) as sheets of `@table-editor/core`, wherever JavaScript runs. Values, cell
styles, number formats, merged cells, widths, heights and frozen rows and columns are kept. Formulas are read as their
last results, and charts, pictures and conditional formats are left out.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Sources; [src/index.ts](src/index.ts) is the public API |
| [test](test/README.md) | Unit tests |
| [package.json](package.json) | Package metadata, dependencies and scripts |
| [tsconfig.json](tsconfig.json) | TypeScript settings for type checking |
| [tsconfig.build.json](tsconfig.build.json) | TypeScript settings for building `dist` |
| [LICENSE](LICENSE) | The repository's license, shipped in the package |

## Examples

```ts
const { sheets, formulaCount } = readXlsx(new Uint8Array(await file.arrayBuffer()));
session.openSheets(file.name, sheets, formulaCount);

const bytes = writeXlsx(session.getSnapshot().workbook);
```
