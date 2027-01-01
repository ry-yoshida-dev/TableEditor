# session

## Overview

Editing a workbook, independent of any user interface.

## Components

| Component | Responsibility |
|-----------|----------------|
| [findJump.ts](findJump.ts) | Cell that Ctrl and an arrow key go to |
| [searchTable.ts](searchTable.ts) | Finding and replacing text in cells |
| [Selection.ts](Selection.ts) | Selected cells, rows or columns, and the size of the grid |
| [TableNotice.ts](TableNotice.ts) | What was done or refused, to be put in words |
| [TableSession.ts](TableSession.ts) | The session and its commands |
| [TableSnapshot.ts](TableSnapshot.ts) | State of a session at one time |
