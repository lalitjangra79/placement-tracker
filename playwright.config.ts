import { defineConfig } from "@playwright/test";

const baseURL = process.env.MOTION_TEST_URL ?? "http://127.0.0.1:3154";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  workers: 1,
  use: {
    baseURL,
    channel: "chromium",
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    },
    trace: "retain-on-failure",
  },
  webServer: process.env.MOTION_TEST_URL ? undefined : {
    command: "npm run start -- --hostname 127.0.0.1 --port 3154",
    url: baseURL,
    reuseExistingServer: true,
  },
});
