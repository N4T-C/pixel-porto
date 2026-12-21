import { defineConfig, devices } from '@playwright/test';

const runStamp = new Date().toISOString().replace(/[:.]/g, '-');

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  outputDir: `../artifacts/diagnostics/runs/${runStamp}/results`,
  reporter: [
    ['list'],
    ['html', { outputFolder: '../artifacts/diagnostics/latest-html', open: 'never' }],
    ['json', { outputFile: `../artifacts/diagnostics/runs/${runStamp}/report.json` }],
  ],
  use: {
    baseURL: 'http://localhost:5175',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { ...devices['Pixel 5'] } },
  ],
});
