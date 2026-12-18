import { expect, test, type Page } from '@playwright/test'

const article = '/articles/article-001'

async function login(page: Page, account: 'guest' | 'author') {
  await page.getByLabel('用户名').fill(account)
  await page.getByLabel('密码').fill('123456')
  await page.getByRole('button', { name: '登录', exact: true }).click()
}

test('公开主页可进入带 Markdown 目录的文章详情，评论和回复刷新后保留', async ({ page }) => {
  await page.goto('/about')
  await expect(page.getByRole('heading', { name: '博主', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: '已发布文章' })).toBeVisible()
  await expect(page.locator('a[href="/articles/article-010"]')).toHaveCount(0)
  await page.locator('a[href="' + article + '"]').click()
  await expect(page).toHaveURL(article)

  const toc = page.getByRole('navigation', { name: '文章目录' })
  await toc.getByRole('link', { name: '我们踩过的坑' }).click()
  await expect(page).toHaveURL(article + '#section-2')
  await expect(page.getByRole('heading', { name: '我们踩过的坑' })).toBeVisible()

  const comments = page.getByRole('region', { name: /^评论/ })
  const heading = comments.getByRole('heading', { level: 2 })
  const articleStats = page.getByText(/次浏览 \d+ 条评论/)
  await expect(heading).toHaveText(/^评论（\d+）$/)
  const originalTotal = Number((await heading.innerText()).match(/\d+/)?.[0])
  const form = comments.getByRole('form', { name: '发表评论' })
  await form.getByLabel('昵称').fill('评论测试读者')
  await form.getByLabel('评论内容').fill('浏览器流程新增的评论')
  await form.getByRole('button', { name: '发表评论' }).click()
  await expect(heading).toHaveText('评论（' + (originalTotal + 1) + '）')
  await expect(articleStats).toContainText(originalTotal + 1 + ' 条评论')

  await comments.getByRole('button', { name: '回复 评论测试读者' }).click()
  await form.getByLabel('昵称').fill('回复测试读者')
  await form.getByLabel('评论内容').fill('浏览器流程新增的回复')
  await form.getByRole('button', { name: '发送回复' }).click()
  await expect(heading).toHaveText('评论（' + (originalTotal + 2) + '）')

  await page.reload()
  const parent = comments
    .locator('li')
    .filter({ has: page.getByText('浏览器流程新增的评论', { exact: true }) })
  await expect(parent.getByText('浏览器流程新增的回复', { exact: true })).toBeVisible()
  await expect(heading).toHaveText('评论（' + (originalTotal + 2) + '）')
})

test('从首页第二页进入文章后可以回到第二页', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: '下一页' }).click()
  await expect(page).toHaveURL('/?page=2')
  await page.getByRole('heading', { level: 3 }).getByRole('link').first().click()
  await expect(page.getByRole('region', { name: '文章互动' })).toBeVisible()
  await page.getByRole('link', { name: '返回首页' }).click()
  await expect(page).toHaveURL('/?page=2')
})

test('匿名点赞和取消更新计数，刷新保留浏览器状态', async ({ page }) => {
  await page.goto(article)
  const like = page.getByRole('button', { name: '点赞文章' })
  const count = page.getByText(/^\d+ 次点赞$/)
  await expect(like).toBeEnabled()
  const initial = Number((await count.innerText()).match(/^\d+/)?.[0])

  await like.click()
  await expect(like).toHaveAttribute('aria-pressed', 'true')
  await expect(count).toHaveText(initial + 1 + ' 次点赞')

  await page.reload()
  await expect(like).toHaveAttribute('aria-pressed', 'true')
  await like.click()
  await expect(like).toHaveAttribute('aria-pressed', 'false')
  await expect(count).toHaveText(initial + ' 次点赞')
})

test('Mock 收藏登录回跳、刷新和账号隔离', async ({ page }) => {
  await page.goto(article)
  await page.getByRole('link', { name: '登录后收藏' }).click()
  await login(page, 'guest')
  await expect(page).toHaveURL(article)

  const favorite = page.getByRole('button', { name: '收藏文章' })
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'false')
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')

  await page.goto('/login?redirect=' + encodeURIComponent(article))
  await login(page, 'author')
  await expect(page).toHaveURL(article)
  await expect(favorite).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByText('1 次收藏', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: '我的收藏' }).click()
  await expect(page.getByText('暂无收藏', { exact: true })).toBeVisible()
})

test('读者登录后可以查看、打开和取消收藏，写作后台仍仅限博主', async ({ page }) => {
  const heading = page.getByRole('heading', { name: '我的收藏' })
  const empty = page.getByText('暂无收藏', { exact: true })
  const navLink = page.getByRole('link', { name: '我的收藏' })
  const listedArticle = page
    .getByRole('region', { name: '我的收藏' })
    .locator(`a[href="${article}"]`)

  await page.goto('/favorites')
  await expect(page).toHaveURL('/login?redirect=%2Ffavorites')
  await expect(navLink).toHaveCount(0)
  await login(page, 'guest')
  await expect(page).toHaveURL('/favorites')
  await expect(heading).toBeVisible()
  await expect(empty).toBeVisible()
  await expect(page.getByRole('button', { name: '退出登录', exact: true })).toBeVisible()
  await expect(
    page.getByRole('navigation', { name: '快捷入口' }).getByText('guest', { exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: '写作后台', exact: true })).toHaveCount(0)

  await page.goto('/admin/articles')
  await expect(page).toHaveURL('/login?redirect=%2Fadmin%2Farticles')

  await page.goto(article)
  const favorite = page.getByRole('button', { name: '收藏文章' })
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await navLink.click()
  await expect(listedArticle).toBeVisible()
  await page.reload()
  await expect(listedArticle).toBeVisible()
  await listedArticle.click()
  await expect(page).toHaveURL(article)
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')

  await navLink.click()
  await page.getByRole('button', { name: '取消收藏', exact: true }).click()
  await expect(empty).toBeVisible()
  await page.reload()
  await expect(empty).toBeVisible()
  await page.goto(article)
  await expect(favorite).toHaveAttribute('aria-pressed', 'false')
})

test('前台显示当前用户名和退出入口，退出后两者均隐藏', async ({ page }) => {
  const shortcuts = page.getByRole('navigation', { name: '快捷入口' })
  const loginLink = shortcuts.getByRole('link', { name: '登录', exact: true })
  const adminLink = shortcuts.getByRole('link', { name: '写作后台', exact: true })
  const logoutButton = page.getByRole('button', { name: '退出登录', exact: true })
  const username = shortcuts.getByText('author', { exact: true })

  await page.goto('/')
  await expect(loginLink).toBeVisible()
  await expect(adminLink).toHaveCount(0)
  await expect(logoutButton).toHaveCount(0)
  await expect(username).toHaveCount(0)
  await loginLink.click()
  await login(page, 'author')
  await expect(page).toHaveURL('/admin/articles')
  await expect(page.getByRole('heading', { name: '文章管理' })).toBeVisible()
  await expect(logoutButton).toHaveCount(0)

  await page.getByRole('link', { name: '返回前台' }).click()
  await expect(logoutButton).toHaveCSS('color', 'rgb(245, 63, 63)')
  await expect(loginLink).toHaveCount(0)
  await expect(adminLink).toBeVisible()
  await expect(shortcuts.getByRole('link', { name: '我的收藏' })).toBeVisible()
  await expect(username).toBeVisible()
  await page.reload()
  await expect(username).toBeVisible()
  await logoutButton.click()
  await expect(loginLink).toBeVisible()
  await expect(logoutButton).toHaveCount(0)
  await expect(username).toHaveCount(0)
  await page.reload()
  await expect(loginLink).toBeVisible()
  await expect(adminLink).toHaveCount(0)
  await expect(username).toHaveCount(0)

  await page.goto('/favorites')
  await expect(page).toHaveURL('/login?redirect=%2Ffavorites')
})
