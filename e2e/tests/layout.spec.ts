import { readFile } from "node:fs/promises";

import { expect } from "@playwright/test";

import { test } from "./support/test.js";

test("draws lines around and between cells, and removes them", async ({ editor }) => {
  const lines = editor.page.locator(".te-border");
  await editor.select("B2:C3");
  await editor.button("罫線").click();
  await editor.button("太線").click();
  await editor.button("外枠").click();
  await expect(lines).toHaveCount(4);
  await editor.button("破線").click();
  await editor.button("内側").click();
  await expect(lines).toHaveCount(6);
  await editor.button("枠なし").click();
  await expect(lines).toHaveCount(0);
  await editor.press("Escape", "Control+Shift+Digit6");
  await expect(lines).toHaveCount(4);
  await editor.press("Control+z");
  await expect(lines).toHaveCount(0);
});

test("writes numbers in a format and keeps their value", async ({ editor }) => {
  await editor.select("B2");
  await editor.page.keyboard.type("1234.5");
  await editor.press("Enter", "ArrowUp");
  await editor.button("表示形式").click();
  await editor.page.getByRole("button", { name: /^通貨 ¥/ }).click();
  await expect(editor.cell("¥1,234.5")).toBeVisible();
  await editor.button("小数点以下の桁数を増やす").click();
  await expect(editor.cell("¥1,234.50")).toBeVisible();
  await expect(editor.value).toHaveValue("1234.5");
  await editor.press("Control+Shift+Digit5");
  await expect(editor.cell("123450%")).toBeVisible();
});

test("grows a row with wrapped text, until it is given a height", async ({ editor }) => {
  const head = editor.page.locator("[data-row='1']");
  await editor.select("F2");
  await editor.page.keyboard.type("とても長いメモを入力して折り返します");
  await editor.press("Enter", "ArrowUp");
  await expect(head).toHaveCSS("height", "26px");
  await editor.button("折り返して全体を表示").click();
  await expect(head).toHaveCSS("height", "64px");
  await editor.select("F6");
  await editor.button("折り返して全体を表示").click();
  await expect(editor.page.locator("[data-row='5']")).toHaveCSS("height", "26px");
  const box = await head.boundingBox();
  const edge = { x: (box?.x ?? 0) + 20, y: (box?.y ?? 0) + (box?.height ?? 0) };
  await editor.drag(edge, { ...edge, y: edge.y + 40 });
  await expect(head).toHaveCSS("height", "104px");
  await editor.page.mouse.dblclick(edge.x, edge.y + 40);
  await expect(head).toHaveCSS("height", "64px");
});

test("resizes every selected row and column together", async ({ editor }) => {
  const column = (index: number) => editor.page.locator(`[data-column='${String(index)}']`);
  const from = await column(1).boundingBox();
  const to = await column(3).boundingBox();
  await editor.drag({ x: (from?.x ?? 0) + 40, y: (from?.y ?? 0) + 10 }, { x: (to?.x ?? 0) + 40, y: (to?.y ?? 0) + 10 });
  const edge = { x: (from?.x ?? 0) + (from?.width ?? 0), y: (from?.y ?? 0) + 10 };
  await editor.drag(edge, { ...edge, x: edge.x + 30 });
  for (const index of [1, 2, 3]) {
    await expect(column(index)).toHaveCSS("width", "122px");
  }
  await editor.page.mouse.dblclick(edge.x + 30, edge.y);
  for (const index of [1, 2, 3]) {
    await expect(column(index)).not.toHaveCSS("width", "122px");
  }
});

test("enters several lines with Alt+Enter", async ({ editor }) => {
  await editor.select("F4");
  await editor.page.keyboard.type("一行目");
  await editor.press("Alt+Enter");
  await editor.page.keyboard.type("二行目");
  await editor.press("Enter");
  await editor.expectValues({ F4: "一行目\n二行目" });
  await expect(editor.page.locator("[data-row='3']")).toHaveCSS("height", "44px");
});

test("copies the format to the cells selected next", async ({ editor }) => {
  await editor.select("A1");
  await editor.button("書式のコピー（次に選んだセルに貼り付け）").click();
  await editor.drag(await editor.locate(2, 1), await editor.locate(3, 2));
  await expect(editor.address).toHaveValue("B3:C4");
  await expect(editor.button("太字")).toHaveAttribute("aria-pressed", "true");
  await editor.select("B5");
  await expect(editor.button("太字")).toHaveAttribute("aria-pressed", "false");
});

test("keeps frozen rows and columns in view", async ({ editor }) => {
  await editor.select("B2");
  await editor.button("行・列の固定").click();
  await editor.page.getByRole("menuitem", { name: "選択セルの上と左を固定" }).click();
  await editor.select("Z150");
  await expect(editor.cell("本店")).not.toBeInViewport();
  await expect(editor.page.locator(".te-pane-corner").getByText("月", { exact: true })).toBeInViewport();
  const { x, y } = await editor.locate(0, 0);
  await editor.page.mouse.click(x, y);
  await expect(editor.address).toHaveValue("A1");
  await editor.page.keyboard.type("Month");
  const input = await editor.input.boundingBox();
  expect(Math.abs((input?.y ?? 0) + 13 - y)).toBeLessThan(3);
  await editor.press("Enter", "Control+ArrowDown", "ArrowDown", "Control+ArrowUp");
  await expect(editor.page.locator(".te-pane-corner").getByText("Month", { exact: true })).toBeInViewport();
  await editor.select("B2");
  await expect(editor.cell("120")).toBeInViewport();
});

test("finds and replaces", async ({ editor }) => {
  await editor.select("A1");
  await editor.press("Control+f");
  const text = editor.page.getByRole("textbox", { name: "検索する文字" });
  await expect(text).toBeFocused();
  await editor.page.keyboard.type("改装");
  await expect(editor.page.getByText("2 件", { exact: true })).toBeVisible();
  await editor.press("Enter");
  await expect(editor.address).toHaveValue("F9");
  await expect(editor.page.getByText("1 / 2 件")).toBeVisible();
  await editor.page.getByRole("textbox", { name: "置き換える文字" }).fill("工事");
  await editor.button("置換").click();
  await expect(editor.address).toHaveValue("F10");
  await editor.button("すべて置換").click();
  await expect(editor.status).toHaveText("1 個のセルを置換しました");
  await editor.press("Escape");
  await expect(text).toBeHidden();
  await expect(editor.input).toBeFocused();
  await editor.expectValues({ F9: "工事", F10: "工事" });
});

test("saves the sheet as a CSV file", async ({ editor }) => {
  const download = editor.page.waitForEvent("download");
  await editor.button("CSVで保存").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("売上.csv");
  const content = await readFile(await file.path(), "utf8");
  expect(content.split("\r\n").slice(0, 2)).toEqual(["\uFEFF月,本店,駅前店,郊外店,平均気温,メモ", "1,120,88,64,6,初売り"]);
});
