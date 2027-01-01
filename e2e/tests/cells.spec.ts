import { expect } from "@playwright/test";

import { test } from "./support/test.js";

test("enters, cancels and undoes values", async ({ editor }) => {
  await editor.select("B2");
  await editor.page.keyboard.type("130");
  await editor.press("Enter");
  await expect(editor.address).toHaveValue("B3");
  await editor.page.keyboard.type("x");
  await editor.press("Escape");
  await editor.expectValues({ B2: "130", B3: "115" });
  await editor.press("Control+z");
  await editor.expectValues({ B2: "120" });
  await editor.press("Control+y");
  await editor.expectValues({ B2: "130" });
});

test("starts an input method on the first key", async ({ editor }) => {
  await editor.select("F2");
  const client = await editor.page.context().newCDPSession(editor.page);
  await client.send("Input.imeSetComposition", { text: "しんねん", selectionStart: 4, selectionEnd: 4 });
  await expect(editor.input).toHaveValue("しんねん");
  await client.send("Input.insertText", { text: "新年" });
  await editor.press("Tab");
  await expect(editor.address).toHaveValue("G2");
  await editor.expectValues({ F2: "新年" });
});

test("edits in the value bar", async ({ editor }) => {
  await editor.select("B2");
  await editor.value.fill("１２");
  await editor.press("Enter");
  await expect(editor.address).toHaveValue("B3");
  await editor.expectValues({ B2: "12" });
});

test("selects by dragging and sums up", async ({ editor }) => {
  await editor.drag(await editor.locate(1, 1), await editor.locate(3, 2));
  await expect(editor.address).toHaveValue("B2:C4");
  await expect(editor.page.getByText("合計 654")).toBeVisible();
});

test("continues numbers with the fill handle", async ({ editor }) => {
  await editor.select("A12:A13");
  const handle = await editor.page.getByTitle("ドラッグで連続データを入力").boundingBox();
  expect(handle).not.toBeNull();
  await editor.drag({ x: (handle?.x ?? 0) + 4, y: (handle?.y ?? 0) + 4 }, await editor.locate(15, 0));
  await expect(editor.address).toHaveValue("A12:A16");
  await editor.expectValues({ A14: "13", A16: "15" });
});

test("copies and pastes through the clipboard with styles", async ({ editor }) => {
  await editor.page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await editor.select("A1:B2");
  await editor.press("Control+c");
  await editor.select("H4");
  await editor.press("Control+v");
  await expect(editor.address).toHaveValue("H4:I5");
  await expect(editor.button("太字")).toHaveAttribute("aria-pressed", "true");
  await editor.expectValues({ I5: "120" });
  await editor.page.evaluate(() => navigator.clipboard.writeText("a\tb\nc"));
  await editor.select("K1");
  await editor.press("Control+v");
  await editor.expectValues({ L1: "b", K2: "c" });
});

test("cuts through the menu", async ({ editor }) => {
  await editor.page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  const { x, y } = await editor.locate(1, 1);
  await editor.page.mouse.click(x, y, { button: "right" });
  await editor.page.getByRole("menuitem", { name: "切り取り" }).click();
  await editor.expectValues({ B2: "" });
  expect(await editor.page.evaluate(() => navigator.clipboard.readText())).toBe("120");
});

test("inserts, deletes, sorts and transposes", async ({ editor }) => {
  await editor.select("B3");
  await editor.button("行を挿入").click();
  await editor.expectValues({ B3: "", B4: "115" });
  await editor.press("Control+z");
  await editor.page.locator("[data-column='1']").click();
  await editor.press("Control+-");
  await editor.expectValues({ B1: "駅前店" });
  await editor.press("Control+z");
  await editor.select("B4");
  await editor.button("降順で並べ替え").click();
  await editor.expectValues({ A1: "月", A2: "12", B2: "188" });
  await editor.press("Control+z", "Control+a");
  await editor.button("行と列を入れ替え").click();
  await expect(editor.address).toHaveValue("A1:M6");
});

test("resizes a column by its border as one step", async ({ editor }) => {
  const head = editor.page.locator("[data-column='1']");
  const box = await editor.page.locator("[data-resize-column='1']").boundingBox();
  const from = { x: (box?.x ?? 0) + 4, y: (box?.y ?? 0) + 10 };
  await editor.drag(from, { x: from.x + 60, y: from.y });
  await expect(head).toHaveCSS("width", "152px");
  await editor.press("Control+z");
  await expect(head).toHaveCSS("width", "92px");
  await expect(editor.button("元に戻す")).toBeDisabled();
});

test("jumps and extends with the keyboard", async ({ editor }) => {
  await editor.select("B1");
  await editor.press("Control+ArrowDown");
  await expect(editor.address).toHaveValue("B13");
  await editor.press("Control+Shift+ArrowUp");
  await expect(editor.address).toHaveValue("B1:B13");
  await editor.press("Delete");
  await editor.expectValues({ B1: "", B13: "" });
});
