# domain

## Overview

Pure TypeScript logic of the editor's view, without React.

## Components

| Component | Responsibility |
|-----------|----------------|
| [AxisMetrics.ts](AxisMetrics.ts) | Places of rows and columns in pixels |
| [AxisView.ts](AxisView.ts) | Rows and columns in view, with the frozen ones |
| [borderLines.ts](borderLines.ts) | Lines to draw for the borders of cells |
| [cellDefaults.ts](cellDefaults.ts) | Font size and widths of cells that were not changed |
| [colorPalette.ts](colorPalette.ts) | Colors offered for text and backgrounds |
| [findTabPosition.ts](findTabPosition.ts) | Place a dragged sheet tab goes to |
| [FontChoice.ts](FontChoice.ts) | Fonts offered for cells, and the search among them |
| [labels](labels/README.md) | Text in each language |
| [numberFormatChoices.ts](numberFormatChoices.ts) | Number formats offered |
| [parseFontSize.ts](parseFontSize.ts) | Reading of an entered font size |
| [rowHeights.ts](rowHeights.ts) | Row heights needed by large fonts |
