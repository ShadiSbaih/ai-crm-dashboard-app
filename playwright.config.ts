import { defineConfig, devices } from '@playwright/test';

const uri = process.env.TEST_MONGO_URI;
if (!uri || !/\/(?:[^/?]*_)?test(?:_[^/?]*)?(?:\?.*)?$/.test(uri))
  throw new Error('Set TEST_MONGO_URI to a dedicated database whose name includes _test');
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 45000,
  expect: { timeout: 10000 },
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
    },
  ],
  webServer: [
    {
      command: 'npm run start -w @crm/api',
      url: 'http://localhost:8000/api/health',
      timeout: 30000,
      reuseExistingServer: false,
      env: {
        MONGO_URI: uri.replace(/(\/[^/?]+)(\?.*)?$/, '$1_browser$2'),
        JWT_SECRET: 'browser-test-secret',
        GEMINI_API_KEY: '',
        PORT: '8000',
        CLIENT_URL: 'http://localhost:5173',
        NODE_ENV: 'test',
      },
    },
    {
      command: 'npm run preview -w @crm/web',
      url: 'http://localhost:5173',
      timeout: 30000,
      reuseExistingServer: false,
    },
  ],
});
