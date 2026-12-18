import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
/** Firefox/WebKit chỉ chạy @smoke. Lần chạy hằng đêm trên CI đặt ALL_BROWSERS=1 để chạy toàn bộ. */
const smokeOnly = process.env.ALL_BROWSERS ? undefined : /@smoke/;

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /*
   * Chạy lại test fail. ParaBank có lỗi khi chịu tải song song (xem docs/FLAKY.md), nên ở máy
   * cũng chạy lại 1 lần. Test chỉ pass ở lần chạy lại vẫn bị đánh dấu "flaky" trong báo cáo → không bị che.
   */
  retries: process.env.CI ? 2 : 1,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /*
   * Nhiều reporter cùng lúc:
   *  - list: in tiến độ ra terminal
   *  - html: báo cáo có trace/ảnh/video (npm run report)
   *  - allure: báo cáo có lịch sử, biểu đồ, nhóm theo tag/suite (npm run report:allure)
   */
  reporter: [
    ['list'],
    // Trên CI mỗi shard ghi blob report; job "report" gộp lại thành 1 báo cáo HTML
    process.env.CI ? ['blob'] : ['html', { open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        environmentInfo: {
          BASE_URL: process.env.BASE_URL ?? 'http://localhost:8080/parabank/',
          Node: process.version,
          OS: process.platform,
        },
      },
    ],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080/parabank/',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    // Bằng chứng để debug khi test fail: trace (xem bằng `npx playwright show-trace`), ảnh, video
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    {
      // Test REST API: không mở trình duyệt, chỉ dùng fixture `request`
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
      dependencies: ['setup'],
    },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /api\//,
      dependencies: ['setup'],
      // không có grep → chạy toàn bộ test giao diện
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testIgnore: /api\//,
      grep: smokeOnly, // chỉ chạy test @smoke, trừ lần chạy hằng đêm
      dependencies: ['setup'],
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testIgnore: /api\//,
      grep: smokeOnly, // chỉ chạy test @smoke, trừ lần chạy hằng đêm
      dependencies: ['setup'],
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
