import { defineConfig, devices } from '@playwright/test';

const testUrl = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3099';
const portMatch = testUrl.match(/:(\d+)/);
const PORT = process.env.PORT || (portMatch ? portMatch[1] : '3099');

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? 'github' : 'html',
  timeout: 60_000,
  use: {
    baseURL: testUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // Auto-start Next.js dev server before running tests
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: testUrl,
    reuseExistingServer: false,
    timeout: 120_000, // 2 min to allow Next.js to compile on cold start
    env: {
      PORT,
      ...(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
        ? { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY }
        : {}),
      ...(process.env.CLERK_SECRET_KEY
        ? { CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY }
        : {}),
      ...(process.env.DATABASE_URL
        ? { DATABASE_URL: process.env.DATABASE_URL }
        : {}),
      ...(process.env.OPENAI_API_KEY
        ? { OPENAI_API_KEY: process.env.OPENAI_API_KEY }
        : {}),
      ...(process.env.NEXT_PUBLIC_SITE_URL
        ? { NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL }
        : {}),
    },
  },
});
