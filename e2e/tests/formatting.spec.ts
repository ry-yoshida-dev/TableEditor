import { fileURLToPath } from "node:url";

import { expect } from "@playwright/test";

import { test } from "./support/test.js";

test("keeps the style while typing", async ({ editor }) => {
  await editor.select("B2");
  await editor.press("Control+b");
  await expect(editor.button("太字")).toHaveAttribute("aria-pressed", "true");
  await editor.page.keyboard.type("121");
  await editor.press("Control+i", "Enter");
  await editor.expectValues({ B2: "121" });
  await expect(editor.button("太字")).toHaveAttribute("aria-pressed", "true");
  await expect(editor.button("斜体")).toHaveAttribute("aria-pressed", "true");
});

test("grows rows with the font, and finds cells below them", async ({ editor }) => {
  const size = editor.page.getByLabel("文字サイズ (pt)");
  await editor.select("B2:C4");
  await size.click();
  await editor.page.keyboard.type("２４");
  await editor.press("Enter");
  await expect(editor.page.locator("[data-row='1']")).toHaveCSS("height", "52px");
  const { x, y } = await editor.locate(4, 1);
  await editor.page.mouse.click(x, y + 3 * 26);
  await expect(editor.address).toHaveValue("B5");
  await size.click();
  await editor.page.keyboard.type("900");
  await editor.press("Enter");
  await expect(editor.status).toHaveText("文字サイズは 1〜409 の数で入力してください");
  await expect(size).toHaveValue("10");
});

test("sets colors and alignment, and clears them without the value", async ({ editor }) => {
  await editor.select("B2");
  await editor.button("文字色").click();
  await editor.button("#d62728").click();
  await editor.button("背景色").click();
  await editor.button("#d2e4f0").click();
  await editor.button("左揃え").click();
  const cell = editor.page.locator(".te-cell", { hasText: /^120$/ });
  await expect(cell).toHaveCSS("color", "rgb(214, 39, 40)");
  await expect(cell).toHaveCSS("background-color", "rgb(210, 228, 240)");
  await expect(cell).toHaveCSS("text-align", "left");
  await editor.button("書式をクリア").click();
  await expect(cell).toHaveCSS("text-align", "right");
});

test("closes a popup with its button, Escape and a press outside", async ({ editor }) => {
  const popup = editor.page.getByRole("dialog", { name: "背景色" });
  await editor.button("背景色").click();
  await expect(popup).toBeVisible();
  await editor.button("背景色").click();
  await expect(popup).toBeHidden();
  await editor.button("背景色").click();
  await editor.press("Escape");
  await expect(popup).toBeHidden();
  await editor.button("背景色").click();
  const { x, y } = await editor.locate(20, 5);
  await editor.page.mouse.click(x, y);
  await expect(popup).toBeHidden();
  await expect(editor.address).toHaveValue("F21");
});

test("refuses a file that is not a font", async ({ editor }) => {
  await editor.button("フォント").click();
  await editor.page.locator("input[accept*='.ttf']").setInputFiles(fileURLToPath(import.meta.url));
  await expect(editor.status).toHaveText("formatting.spec.ts はフォントとして読み込めませんでした");
});
