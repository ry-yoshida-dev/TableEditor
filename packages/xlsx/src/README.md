# src

## Overview

Sources of `@table-editor/xlsx`; [index.ts](index.ts) is the public API.

## Components

| Component | Responsibility |
|-----------|----------------|
| [colors.ts](colors.ts) | Colors of a file as `#rrggbb` |
| [formatCode.ts](formatCode.ts) | Number formats and their codes in Excel |
| [packageParts.ts](packageParts.ts) | Files in the archive and the links between them |
| [readSheet.ts](readSheet.ts) | One worksheet |
| [readStyles.ts](readStyles.ts) | Cell styles of a file |
| [readXlsx.ts](readXlsx.ts) | Reading a whole workbook |
| [units.ts](units.ts) | Widths and heights in Excel's units |
| [writeSheet.ts](writeSheet.ts) | XML of a worksheet |
| [writeStyles.ts](writeStyles.ts) | XML of the cell styles |
| [writeXlsx.ts](writeXlsx.ts) | Writing a whole workbook |
| [XlsxFormatError.ts](XlsxFormatError.ts) | Raised for a file that is not a workbook |
| [xml.ts](xml.ts) | Parsing and escaping XML |
