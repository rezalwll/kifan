import { defineConfig, devices } from "@playwright/test";

const preview = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  timeout: 60_000,
  workers: 1,
  reporter: "line",
  use: {
    baseURL: preview ?? "http://127.0.0.1:4183",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
    channel: "chromium",
  },
  webServer: preview ? undefined : {
    command: "npm run dev -- --hostname 127.0.0.1 --port 4183",
    url: "http://127.0.0.1:4183",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
