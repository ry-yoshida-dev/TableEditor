# grid

## Overview

The cells of the active sheet, and entering values into them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [CellInput.tsx](CellInput.tsx) | Field over the active cell, taking keys, text and the clipboard |
| [CellMenu.tsx](CellMenu.tsx) | Commands for the selected cells |
| [ColumnHeads.tsx](ColumnHeads.tsx) | Column letters, selecting and resizing columns |
| [FillPreview.ts](FillPreview.ts) | Cells that dragging the fill handle would fill |
| [Grid.tsx](Grid.tsx) | Scrolling, selecting with the pointer, and the layers below |
| [GridCells.tsx](GridCells.tsx) | Values of the cells in view |
| [GridOutline.tsx](GridOutline.tsx) | Frame around a range |
| [handleGridKey.ts](handleGridKey.ts) | Keyboard shortcuts |
| [measureColumnWidth.ts](measureColumnWidth.ts) | Width that shows every value of a column |
| [RowHeads.tsx](RowHeads.tsx) | Row numbers, selecting rows |
| [toCellCss.ts](toCellCss.ts) | CSS of a cell style |
| [ValueBar.tsx](ValueBar.tsx) | Address of the selection and value of the active cell |
