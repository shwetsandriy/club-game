import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 60000,
  use: { baseURL: "http://127.0.0.1:4173/hotel-story/" },
  projects: [
    { name: "iphone-webkit", use: { ...devices["iPhone 13"] } },
    {
      name: "compact-chromium",
      use: { ...devices["iPhone SE"], browserName: "chromium" },
    },
  ],
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --base /hotel-story/",
    url: "http://127.0.0.1:4173/hotel-story/",
  },
});
