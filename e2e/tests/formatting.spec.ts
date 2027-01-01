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
  await editor.button("文字色を選択").click();
  await editor.button("青").click();
  await expect(editor.input).toBeFocused();
  await editor.button("背景色を選択").click();
  await editor.button("青（淡）").click();
  await editor.button("左揃え").click();
  const cell = editor.page.locator(".te-cell", { hasText: /^120$/ });
  await expect(cell).toHaveCSS("color", "rgb(31, 119, 180)");
  await expect(cell).toHaveCSS("background-color", "rgb(210, 228, 240)");
  await expect(cell).toHaveCSS("text-align", "left");
  await editor.button("書式をクリア").click();
  await expect(cell).toHaveCSS("text-align", "right");
});

test("gives other cells the color chosen last", async ({ editor }) => {
  await editor.select("B2");
  await editor.button("文字色を選択").click();
  await editor.button("緑").click();
  await editor.select("B3");
  await editor.button("文字色：緑").click();
  await expect(editor.input).toBeFocused();
  await expect(editor.page.locator(".te-cell", { hasText: /^115$/ })).toHaveCSS("color", "rgb(44, 160, 44)");
  await editor.button("文字色を選択").click();
  await editor.button("自動（黒）").click();
  await expect(editor.page.locator(".te-cell", { hasText: /^115$/ })).toHaveCSS("color", "rgb(25, 25, 25)");
});

test("draws lines in a color chosen in the popup of the lines", async ({ editor }) => {
  const popup = editor.page.getByRole("dialog", { name: "罫線" });
  await editor.select("B2");
  await editor.button("罫線").click();
  await editor.button("線の色：黒").click();
  await editor.press("Escape");
  await expect(editor.page.getByRole("dialog", { name: "線の色" })).toBeHidden();
  await expect(popup).toBeVisible();
  await editor.button("線の色：黒").click();
  await editor.button("赤").click();
  await expect(popup).toBeVisible();
  await editor.button("下罫線").click();
  await expect(editor.page.locator(".te-border")).toHaveCount(1);
  await editor.press("Escape");
  await expect(popup).toBeHidden();
});

test("closes a popup with its button, Escape and a press outside", async ({ editor }) => {
  const popup = editor.page.getByRole("dialog", { name: "背景色" });
  await editor.button("背景色を選択").click();
  await expect(popup).toBeVisible();
  await editor.button("背景色を選択").click();
  await expect(popup).toBeHidden();
  await editor.button("背景色を選択").click();
  await editor.press("Escape");
  await expect(popup).toBeHidden();
  await editor.button("背景色を選択").click();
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
