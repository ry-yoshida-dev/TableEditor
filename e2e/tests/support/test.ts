import { test as base } from "@playwright/test";

import { EditorPage } from "./EditorPage.js";

/** Test given the opened demo page, which fails when the page throws. */
export const test = base.extend<{ readonly editor: EditorPage }>({
  editor: async ({ page }, use) => {
    const editor = new EditorPage(page);
    await editor.open();
    await use(editor);
    editor.expectNoErrors();
  },
});
