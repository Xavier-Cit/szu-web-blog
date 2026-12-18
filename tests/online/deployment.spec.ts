import { env } from 'node:process'
import { expect, test, type Page } from '@playwright/test'

const article = '/articles/' + encodeURIComponent(env.BLOG_TEST_ARTICLE_ID ?? 'article-001')

async function favoriteButton(page: Page) {
  const button = page.getByRole('button', { name: '收藏文章' })
  await expect(button).toBeEnabled()
  return button
}

async function changeFavorite(page: Page, favorited: boolean) {
  const button = await favoriteButton(page)
  const response = page.waitForResponse(
    (result) =>
      new URL(result.url()).pathname === '/api' + article + '/favorite' &&
      result.request().method() === (favorited ? 'PUT' : 'DELETE'),
  )
  await button.click()
  expect((await response).ok()).toBe(true)
  await expect(button).toHaveAttribute('aria-pressed', String(favorited))
}

async function login(page: Page, username: string, password: string) {
  if (env.BLOG_CONTRACT_FIXTURE === '1') {
    await page.addInitScript(() => {
      localStorage.setItem('szu-web-blog:token:v1', 'unused-mock-token')
    })
  }
  await page.goto(article)
  await page.getByRole('link', { name: '登录后收藏' }).click()
  await page.getByLabel('用户名').fill(username)
  if (env.BLOG_CONTRACT_FIXTURE === '1') {
    await expect(page.getByText('演示账号（点击填入）')).toHaveCount(0)
  }
  await page.getByLabel('密码').fill(password)
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page).toHaveURL(article)
  await favoriteButton(page)
}

test('公开文章列表、详情互动读取和登录回跳参数可用', async ({ page }) => {
  const profile = await page.goto('/about')
  expect(profile?.ok()).toBe(true)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const publishedArticles = page.getByRole('region', { name: '已发布文章' })
  const articleLinks = publishedArticles
    .getByRole('link')
    .and(page.locator('a[href^="/articles/"]'))
  await expect(articleLinks.first(), '博主主页需加载至少一篇已发布文章').toBeVisible()

  const detail = await page.goto(article)
  expect(detail?.ok()).toBe(true)
  await expect(page.getByRole('region', { name: '文章互动' })).toBeVisible()
  await expect(page.getByRole('button', { name: '点赞文章' }), '需成功读取点赞状态').toBeEnabled()
  const comments = page.getByRole('region', { name: /^评论/ })
  await expect(
    comments.getByRole('heading', { name: /^评论（\d+）$/ }),
    '需成功读取评论列表和数量',
  ).toBeVisible()
  if (env.BLOG_CONTRACT_FIXTURE === '1') {
    expect(await page.evaluate(() => typeof window.__resetMockDb)).toBe('undefined')
  }
  await page.getByRole('link', { name: '登录后收藏' }).click()
  await expect(page.getByRole('button', { name: '登录', exact: true })).toBeVisible()
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(article)
})

test('Mock 静态站点缺失资源和 API 返回 404', async ({ request }) => {
  test.skip(env.BLOG_TEST_MOCK_HOST !== '1', '仅在 Mock 静态托管环境校验')
  for (const path of ['/assets/__missing_blog_asset__.js', '/api', '/api/articles']) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
  }
})

test('真实后端的同账号跨设备同步与不同账号隔离', async ({ browser, baseURL }) => {
  const firstUsername = env.BLOG_TEST_USERNAME
  const firstPassword = env.BLOG_TEST_PASSWORD
  const secondUsername = env.BLOG_SECOND_TEST_USERNAME
  const secondPassword = env.BLOG_SECOND_TEST_PASSWORD
  if (env.BLOG_TEST_WRITES !== '1') {
    test.skip(true, '启用写入验收前需确认测试环境和测试数据')
    return
  }
  if (
    !firstUsername ||
    !firstPassword ||
    !secondUsername ||
    !secondPassword ||
    !env.BLOG_TEST_ARTICLE_ID
  ) {
    throw new Error('已启用写入验收，请提供预置文章及两个测试账号')
  }
  expect(firstUsername).not.toBe(secondUsername)

  const contexts = await Promise.all(
    Array.from({ length: 3 }, () => browser.newContext({ baseURL })),
  )
  try {
    const [first, otherDevice, otherAccount] = await Promise.all(
      contexts.map((context) => context.newPage()),
    )
    await Promise.all([
      login(first, firstUsername, firstPassword),
      login(otherDevice, firstUsername, firstPassword),
      login(otherAccount, secondUsername, secondPassword),
    ])

    const firstButton = await favoriteButton(first)
    const initial = (await firstButton.getAttribute('aria-pressed')) === 'true'
    const otherButton = await favoriteButton(otherAccount)
    const otherInitial = (await otherButton.getAttribute('aria-pressed')) === 'true'
    try {
      await expect(await favoriteButton(otherDevice)).toHaveAttribute(
        'aria-pressed',
        String(initial),
      )
      await changeFavorite(first, !initial)

      await otherDevice.reload()
      const otherDeviceButton = await favoriteButton(otherDevice)
      await expect(otherDeviceButton).toHaveAttribute('aria-pressed', String(!initial))

      await otherAccount.reload()
      await expect(otherButton).toHaveAttribute('aria-pressed', String(otherInitial))

      await otherAccount.getByRole('link', { name: '我的收藏' }).click()
      const otherAccountList = otherAccount.getByRole('region', { name: '我的收藏' })
      await expect(
        otherAccountList.getByRole('list').or(otherAccountList.getByText('暂无收藏')),
      ).toBeVisible()
      await expect(otherAccountList.locator(`a[href="${article}"]`)).toHaveCount(
        otherInitial ? 1 : 0,
      )

      await otherDevice.getByRole('link', { name: '我的收藏' }).click()
      const list = otherDevice.getByRole('region', { name: '我的收藏' })
      await expect(list.getByRole('list').or(list.getByText('暂无收藏'))).toBeVisible()
      const listedArticle = list.locator(`a[href="${article}"]`)
      await expect(listedArticle).toHaveCount(initial ? 0 : 1)
      if (initial) {
        await otherDevice.goto(article)
        await changeFavorite(otherDevice, true)
      } else {
        await listedArticle.click()
        await expect(otherDevice).toHaveURL(article)
        await expect(otherDeviceButton).toHaveAttribute('aria-pressed', 'true')
        await otherDevice.getByRole('link', { name: '我的收藏' }).click()
        const row = list
          .getByRole('listitem')
          .filter({ has: otherDevice.locator(`a[href="${article}"]`) })
        await row.getByRole('button', { name: '取消收藏', exact: true }).click()
        await expect(listedArticle).toHaveCount(0)
      }
      await first.reload()
      await expect(firstButton).toHaveAttribute('aria-pressed', String(initial))
    } finally {
      await first.reload()
      if ((await (await favoriteButton(first)).getAttribute('aria-pressed')) !== String(initial)) {
        await changeFavorite(first, initial)
      }
    }
  } finally {
    await Promise.all(contexts.map((context) => context.close()))
  }
})
