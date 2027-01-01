import { expect, type Locator, type Page, test } from "@playwright/test";

const SALES = "売上";
const GOALS = "目標";

function part(page: Page, name: string): Locator {
  return page.getByRole("region", { name });
}

function field(area: Locator): Locator {
  return area.getByRole("textbox", { name: /^セル [A-Z]+\d+/ });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/embedded.html");
  await expect(part(page, SALES).getByText("本店", { exact: true })).toBeVisible();
});

test("keeps most of a small place for the cells", async ({ page }) => {
  const sales = part(page, SALES);
  const body = await sales.locator(".te-body").boundingBox();
  expect(body?.height ?? 0).toBeGreaterThan(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("shows the tools without room on demand, over the cells", async ({ page }) => {
  const sales = part(page, SALES);
  const tools = sales.getByRole("toolbar", { name: "書式" });
  const more = tools.getByRole("button", { name: "その他のツール" });
  const before = await sales.locator(".te-body").boundingBox();
  await more.click();
  await tools.getByRole("button", { name: "右揃え" }).click();
  await tools.getByRole("button", { name: "セルの結合" }).click();
  await page.keyboard.press("Escape");
  await expect(more).toHaveAttribute("aria-expanded", "true");
  expect(await sales.locator(".te-body").boundingBox()).toEqual(before);
  await sales.getByText("142", { exact: true }).click();
  await expect(more).toHaveAttribute("aria-expanded", "false");
});

test("reaches the tools without room with the keyboard", async ({ page }) => {
  const tools = part(page, SALES).getByRole("toolbar", { name: "書式" });
  await tools.getByRole("button", { name: "取り消し線" }).focus();
  for (let step = 0; step < 12; step += 1) {
    await page.keyboard.press("Tab");
  }
  await expect(tools.getByRole("button", { name: "その他のツール" })).toHaveAttribute("aria-expanded", "true");
});

test("keeps the styles of the application out", async ({ page }) => {
  const sales = part(page, SALES);
  for (const button of [sales.getByRole("button", { name: "元に戻す" }), sales.getByRole("tab", { name: "商品" })]) {
    await expect(button).toHaveCSS("margin", "0px");
    await expect(button).toHaveCSS("text-transform", "none");
    await expect(button).toHaveCSS("letter-spacing", "normal");
  }
  await expect(sales.getByLabel("セル番地")).toHaveCSS("margin", "0px");
  await expect(page.getByRole("button", { name: "編集を終える" })).toHaveCSS("margin", "4px");
});

test("shows a table without the parts around it", async ({ page }) => {
  const goals = part(page, GOALS);
  await expect(goals.getByText("駅前店", { exact: true })).toBeVisible();
  await expect(goals.getByRole("toolbar")).toHaveCount(0);
  await expect(goals.getByLabel("セル番地")).toHaveCount(0);
  await expect(goals.getByRole("tablist")).toHaveCount(0);
  await expect(page.locator("input[type=file]").first()).toBeHidden();
});

test("lets nothing be changed while it is read only, but selected and copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const sales = part(page, SALES);
  await page.getByRole("button", { name: "編集を終える" }).click();
  const cell = sales.locator(".te-cell").getByText("142", { exact: true });
  const content = await sales.locator(".te-canvas").innerText();
  await cell.dblclick();
  await expect(field(sales)).toBeFocused();
  for (const key of [
    "9",
    "F2",
    "Delete",
    "Backspace",
    "Control+b",
    "Control+d",
    "Control+x",
    "Control+v",
    "Control+-",
    "Control+Shift+Digit6",
    "Shift+F11",
  ]) {
    await page.keyboard.press(key);
  }
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("142");
  await expect(field(sales)).toHaveAttribute("data-editing", "false");
  expect(await sales.locator(".te-canvas").innerText()).toBe(content);
  await expect(sales.locator(".te-border")).toHaveCount(0);
  await expect(sales.getByRole("tab")).toHaveText(["売上", "商品"]);
  await sales.getByRole("tab", { name: "商品" }).dblclick();
  await expect(sales.getByRole("textbox", { name: "名前を変更" })).toHaveCount(0);
  await expect(sales.getByRole("button", { name: "新しいシート" })).toHaveCount(0);
  await expect(sales.getByRole("toolbar", { name: "書式" })).toHaveCount(0);
  await expect(sales.locator("[data-fill-handle], .te-resizer")).toHaveCount(0);
  await sales.locator(".te-body").click({ button: "right", position: { x: 40, y: 40 } });
  await expect(page.getByRole("menuitem")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+f");
  await expect(sales.getByRole("textbox", { name: "検索する文字" })).toBeFocused();
  await expect(sales.getByRole("textbox", { name: "置き換える文字" })).toHaveCount(0);
  await page.getByRole("button", { name: "編集する" }).click();
  await sales.getByRole("tab", { name: "売上" }).click();
  await cell.click();
  await page.keyboard.type("7");
  await page.keyboard.press("Enter");
  await expect(cell).toHaveCount(0);
});
