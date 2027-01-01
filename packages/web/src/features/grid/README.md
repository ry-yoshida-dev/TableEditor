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
| [FrozenPane.tsx](FrozenPane.tsx) | Part of the grid that does not scroll |
| [Grid.tsx](Grid.tsx) | Scrolling, selecting with the pointer, and the layers below |
| [GridBorders.tsx](GridBorders.tsx) | Lines drawn between cells |
| [GridCells.tsx](GridCells.tsx) | Values of the cells in view |
| [GridLayer.tsx](GridLayer.tsx) | Cells of a range with their lines and the selection |
| [GridOutline.tsx](GridOutline.tsx) | Frame around a range |
| [handleGridKey.ts](handleGridKey.ts) | Keyboard shortcuts |
| [measureColumnWidth.ts](measureColumnWidth.ts) | Width that shows every value of a column |
| [measureWrappedHeights.ts](measureWrappedHeights.ts) | Row heights that wrapped texts need |
| [RowHeads.tsx](RowHeads.tsx) | Row numbers, selecting and resizing rows |
| [SizePreview.ts](SizePreview.ts) | Sizes while a border of a head is dragged |
| [toCellCss.ts](toCellCss.ts) | CSS of a cell style |
| [useRowHeights.ts](useRowHeights.ts) | Heights of the rows, given or fitting their text |
| [ValueBar.tsx](ValueBar.tsx) | Address of the selection and value of the active cell |
