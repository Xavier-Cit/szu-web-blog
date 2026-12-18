import { env } from 'node:process'
import { defineConfig } from '@playwright/test'
import {
  articleId,
  authorId,
  fixtureOrigin,
  accounts,
} from './tests/fixtures/favorite-contract-data.mjs'

Object.assign(env, {
  BLOG_CONTRACT_FIXTURE: '1',
  BLOG_TEST_WRITES: '1',
  BLOG_TEST_ARTICLE_ID: articleId,
  BLOG_TEST_USERNAME: accounts[0].username,
  BLOG_TEST_PASSWORD: accounts[0].password,
  BLOG_SECOND_TEST_USERNAME: accounts[1].username,
  BLOG_SECOND_TEST_PASSWORD: accounts[1].password,
})

export default defineConfig({
  testDir: './tests/online',
  outputDir: './test-results/contract',
  workers: 1,
  use: {
    baseURL: fixtureOrigin,
    browserName: 'chromium',
    launchOptions: { executablePath: env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'node tests/fixtures/favorite-contract-server.mjs',
    url: fixtureOrigin,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
    env: { VITE_USE_MOCK: 'false', VITE_API_BASE: '/api', VITE_BLOG_AUTHOR_ID: authorId },
  },
})
