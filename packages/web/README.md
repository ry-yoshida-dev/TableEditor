# @table-editor/web

## Overview

React `TableEditor`, which shows a `TableSession` of `@table-editor/core`. The text is in English or Japanese by the
language of the browser unless given, and colors can be changed through the `--te-*` custom properties of
[the theme](src/theme/baseStyles.ts).

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Sources; [src/index.ts](src/index.ts) is the public API |
| [package.json](package.json) | Package metadata, dependencies and scripts |
| [tsconfig.json](tsconfig.json) | TypeScript settings for type checking |
| [tsconfig.build.json](tsconfig.build.json) | TypeScript settings for building `dist` |
| [LICENSE](LICENSE) | The repository's license, shipped in the package |

## Examples

A part beside the editor that follows its selection:

```tsx
function Total({ session }: { readonly session: TableSession }): ReactElement {
  useTableSnapshot(session);
  const { sum } = summarizeRange(session.getActiveSheet().table, session.getValueRange());
  return <output>{sum}</output>;
}
```

Fonts of the application in place of those of the computer. The page must have loaded them under these names:

```tsx
<TableEditor session={session} fonts={[{ family: "Noto Sans JP", group: "japanese" }]} />
```
