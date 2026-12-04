import { defineConfig, devices } from "@playwright/test";
import path from "path";

const e2eDbUrl = `file:${path.resolve(__dirname, "prisma/e2e.db").replace(/\\/g, "/")}`;
const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  timeout: 180000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  expect: {
    timeout: 15000,
  },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `${npmBin} run dev -- --port 3000`,
    url: "http://127.0.0.1:3000/dashboard",
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      DATABASE_URL: e2eDbUrl,
    },
  },
});
