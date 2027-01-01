import { defineConfig } from "@playwright/test";

const PAGE_PORT = 5175;
const isCi = process.env["CI"] !== undefined;
// Uses a browser installed on the computer, such as "msedge", in place of the Chromium of Playwright.
const channel = process.env["E2E_BROWSER_CHANNEL"];

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: isCi,
  reporter: isCi ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PAGE_PORT}`,
    locale: "ja-JP",
    trace: "retain-on-failure",
    viewport: { width: 1200, height: 760 },
  },
  projects: [{ name: "chromium", use: { browserName: "chromium", ...(channel !== undefined && { channel }) } }],
  webServer: {
    command: `npm run dev -- --port ${PAGE_PORT} --strictPort`,
    cwd: "../examples/web",
    url: `http://localhost:${PAGE_PORT}`,
    reuseExistingServer: !isCi,
  },
});
