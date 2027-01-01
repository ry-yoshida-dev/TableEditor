# behaviors

## Overview

React hooks of the editor.

## Components

| Component | Responsibility |
|-----------|----------------|
| [EditorContext.ts](EditorContext.ts) | Session, text and focus shared by the parts of one editor |
| [installedFonts.ts](installedFonts.ts) | Well-known fonts this computer has |
| [useFonts.ts](useFonts.ts) | Fonts to offer, and adding one from a file |
| [useTableSession.ts](useTableSession.ts) | A session kept for the life of a component |
| [useTableSnapshot.ts](useTableSnapshot.ts) | State of a session, followed by rendering |
| [useViewport.ts](useViewport.ts) | Visible part of a scrolled element |
