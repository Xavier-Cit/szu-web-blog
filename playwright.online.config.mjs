import { env } from 'node:process'
import { defineConfig } from '@playwright/test'

const baseURL = env.PLAYWRIGHT_ONLINE_URL
if (!baseURL) {
  throw new Error('请为线上验收设置 PLAYWRIGHT_ONLINE_URL')
}

export default defineConfig({
  testDir: './tests/online',
  outputDir: './test-results/online',
  workers: 1,
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
})
