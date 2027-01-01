import { expect, type Locator, type Page } from "@playwright/test";

const COLUMN_WIDTH = 92;
const ROW_HEIGHT = 26;

/** The demo page, addressed the way a user sees it. Cells must be in view and have their default size. */
export class EditorPage {
  public readonly address: Locator;
  public readonly value: Locator;
  public readonly input: Locator;
  public readonly status: Locator;
  public readonly tabs: Locator;
  private readonly body: Locator;
  private readonly errors: string[] = [];

  public constructor(public readonly page: Page) {
    this.address = page.getByLabel("セル番地");
    this.value = page.getByLabel("セルの値");
    this.input = page.getByRole("textbox", { name: /^セル [A-Z]+\d+/ });
    this.status = page.getByRole("status");
    this.tabs = page.getByRole("tab");
    this.body = page.locator(".te-body");
    page.on("pageerror", (error) => this.errors.push(error.message));
  }

  public async open(): Promise<void> {
    await this.page.goto("/");
    await expect(this.tabs).toHaveText(["売上", "商品"]);
  }

  /** Go to cells written as `B2` or `B2:C4`. */
  public async select(address: string): Promise<void> {
    await this.address.fill(address);
    await this.address.press("Enter");
    await expect(this.input).toBeFocused();
  }

  /** Values of cells, one after another, read from the bar above the grid. */
  public async expectValues(cells: Readonly<Record<string, string>>): Promise<void> {
    for (const [address, value] of Object.entries(cells)) {
      await this.select(address);
      await expect(this.value, address).toHaveValue(value);
    }
  }

  public async press(...keys: readonly string[]): Promise<void> {
    for (const key of keys) {
      await this.page.keyboard.press(key);
    }
  }

  public button(name: string): Locator {
    return this.page.getByRole("button", { name, exact: true });
  }

  /** Cell showing exactly a text. */
  public cell(text: string): Locator {
    return this.page.locator(".te-cell").getByText(text, { exact: true });
  }

  /** Middle of a cell in the window. */
  public async locate(row: number, column: number): Promise<{ readonly x: number; readonly y: number }> {
    const box = await this.body.boundingBox();
    if (box === null) {
      throw new RangeError("The grid is not shown.");
    }
    return { x: box.x + (column + 0.5) * COLUMN_WIDTH, y: box.y + (row + 0.5) * ROW_HEIGHT };
  }

  public async drag(from: { readonly x: number; readonly y: number }, to: { readonly x: number; readonly y: number }): Promise<void> {
    await this.page.mouse.move(from.x, from.y);
    await this.page.mouse.down();
    await this.page.mouse.move(to.x, to.y, { steps: 5 });
    await this.page.mouse.up();
  }

  /** Drop a file on the editor. */
  public async drop(name: string, bytes: readonly number[]): Promise<void> {
    const dataTransfer = await this.page.evaluateHandle(
      ([fileName, content]) => {
        const transfer = new DataTransfer();
        transfer.items.add(new File([new Uint8Array(content)], fileName));
        return transfer;
      },
      [name, [...bytes]] as const,
    );
    await this.page.locator(".te-editor").dispatchEvent("drop", { dataTransfer });
  }

  /** Fail if the page threw anything. */
  public expectNoErrors(): void {
    expect(this.errors).toEqual([]);
  }
}
