# src

## Overview

Sources of `@table-editor/core`; [index.ts](index.ts) is the public API.

## Components

| Component | Responsibility |
|-----------|----------------|
| [borderCells.ts](borderCells.ts) | Drawing lines around and between cells |
| [CellRange.ts](CellRange.ts) | Ranges and their text such as `B2:D5` |
| [Cells.ts](Cells.ts) | Operations moving values together with their styles |
| [CellStyle.ts](CellStyle.ts) | How a cell looks, and changing it |
| [cellText.ts](cellText.ts) | Text of a value, and the value of entered text |
| [dateText.ts](dateText.ts) | Dates and times as the numbers spreadsheets use |
| [delimitedText.ts](delimitedText.ts) | CSV and TSV files, and the text on the clipboard |
| [fillRange.ts](fillRange.ts) | Continuing values as the fill handle does |
| [findChangedRange.ts](findChangedRange.ts) | Where two states of cells differ |
| [mergeCells.ts](mergeCells.ts) | Making cells ready to be shown as one |
| [mergedRanges.ts](mergedRanges.ts) | Which cells are shown as one |
| [numberFormat.ts](numberFormat.ts) | How numbers are written |
| [session](session/README.md) | Editing a workbook with a selection and undo |
| [sortRows.ts](sortRows.ts) | Sorting |
| [structureEdit.ts](structureEdit.ts) | Inserting and deleting rows and columns |
| [summarizeRange.ts](summarizeRange.ts) | Count, sum and mean |
| [Table.ts](Table.ts) | Grids of values, and reading and writing blocks of them |
| [transposeRange.ts](transposeRange.ts) | Swapping rows and columns |
| [Workbook.ts](Workbook.ts) | Sheets and their names |
