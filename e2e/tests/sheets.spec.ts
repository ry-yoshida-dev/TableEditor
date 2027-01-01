import { expect } from "@playwright/test";

import { test } from "./support/test.js";

test("adds, renames, duplicates, deletes and undoes", async ({ editor }) => {
  await editor.select("A1");
  await editor.press("Shift+F11");
  await expect(editor.tabs).toHaveText(["売上", "シート3", "商品"]);
  await editor.tabs.nth(1).dblclick();
  const name = editor.page.getByLabel("名前を変更");
  await name.fill("商品");
  await name.press("Enter");
  await expect(editor.status).toHaveText("同じ名前のシートがあります");
  await name.fill("集計");
  await name.press("Enter");
  await expect(editor.tabs).toHaveText(["売上", "集計", "商品"]);
  await editor.tabs.nth(0).click({ button: "right" });
  await editor.page.getByRole("menuitem", { name: "複製" }).click();
  await expect(editor.tabs).toHaveText(["売上", "売上 (2)", "集計", "商品"]);
  await editor.tabs.nth(1).click({ button: "right" });
  await editor.page.getByRole("menuitem", { name: "削除" }).click();
  await expect(editor.tabs).toHaveText(["売上", "集計", "商品"]);
  await editor.press("Control+z", "Control+z", "Control+z", "Control+z");
  await expect(editor.tabs).toHaveText(["売上", "商品"]);
});

test("reorders tabs by dragging", async ({ editor }) => {
  const first = await editor.tabs.nth(0).boundingBox();
  const second = await editor.tabs.nth(1).boundingBox();
  const y = (first?.y ?? 0) + 10;
  await editor.drag({ x: (first?.x ?? 0) + 20, y }, { x: (second?.x ?? 0) + (second?.width ?? 0) - 4, y });
  await expect(editor.tabs).toHaveText(["商品", "売上"]);
});

test("keeps the selection of each sheet and lists them", async ({ editor }) => {
  await editor.select("C5");
  await editor.press("Alt+PageDown");
  await expect(editor.address).toHaveValue("A1");
  await editor.button("シートの一覧").click();
  await editor.page.getByRole("menuitem", { name: "売上" }).click();
  await expect(editor.address).toHaveValue("C5");
});

test("opens a dropped Shift_JIS file of 50,000 rows in a new sheet", async ({ editor }) => {
  const rows = Array.from({ length: 50_000 }, (_row, index) => `x${index},${index}\n`).join("");
  await editor.drop("大.csv", [0x93, 0xfa, 0x96, 0x7b, 0x2c, 0x31, 0x0a, ...Buffer.from(rows)]);
  await expect(editor.tabs).toHaveText(["売上", "大", "商品"]);
  await editor.expectValues({ A1: "日本", B50001: "49999" });
  const startedAt = Date.now();
  await editor.page.keyboard.type("5");
  await editor.press("Enter");
  await expect(editor.address).toHaveValue("B50002");
  expect(Date.now() - startedAt).toBeLessThan(1000);
});

test("fits a narrow window without scrolling the page", async ({ editor }) => {
  await editor.page.setViewportSize({ width: 420, height: 700 });
  expect(await editor.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
