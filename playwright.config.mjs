import { env } from 'node:process'
import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4178'

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results/mock',
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4178 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    env: { VITE_USE_MOCK: 'true', VITE_MOCK_DELAY: '0' },
  },
})
