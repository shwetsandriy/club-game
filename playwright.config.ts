import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 90000,
  use: {
    baseURL: "http://127.0.0.1:4173/hotel-story/",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    {
      name: "iphone-webkit",
      use: {
        ...devices["iPhone 13"],
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "compact-chromium",
      use: {
        ...devices["iPhone SE"],
        browserName: "chromium",
      },
    },
  ],
  webServer: [
    {
      command: "npm run preview -- --host 127.0.0.1 --base /hotel-story/",
      url: "http://127.0.0.1:4173/hotel-story/",
    },
    {
      command:
        "npm run dev -- --host 127.0.0.1 --port 4174 --strictPort --base /hotel-story/",
      url: "http://127.0.0.1:4174/hotel-story/",
    },
  ],
});
