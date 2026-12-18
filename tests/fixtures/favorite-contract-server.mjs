import { randomUUID } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { DatabaseSync } from 'node:sqlite'
import { text } from 'node:stream/consumers'
import { URL } from 'node:url'
import { build, preview } from 'vite'
import { createFavoriteHandler } from '../../server/favorites/handler.mjs'
import { accounts, articleId, authorId, fixtureOrigin } from './favorite-contract-data.mjs'

const database = new DatabaseSync(':memory:')
database.exec(`
  CREATE TABLE users (id TEXT PRIMARY KEY);
  CREATE TABLE articles (id TEXT PRIMARY KEY, title TEXT NOT NULL, status TEXT NOT NULL);
`)
for (const account of accounts) database.prepare('INSERT INTO users VALUES (?)').run(account.id)
const title = '共享收藏联调文章'
database.prepare("INSERT INTO articles VALUES (?, ?, 'published')").run(articleId, title)
database.exec(
  readFileSync(new URL('../../server/favorites/001-create-favorites.sql', import.meta.url), 'utf8'),
)

const sessions = new Map()
const sessionFrom = (cookie = '') => cookie.match(/(?:^|;\s*)contract_session=([^;]+)/)?.[1]
const favoriteHandler = createFavoriteHandler({
  database,
  origin: process.env.BLOG_CONTRACT_PUBLIC_ORIGIN ?? fixtureOrigin,
  resolveUserId: (request) =>
    sessions.get(sessionFrom(request.headers.get('cookie') ?? ''))?.id ?? null,
})

const publishedAt = '2026-12-17T08:00:00.000Z'
const articleSummary = {
  id: articleId,
  authorId,
  title,
  summary: '由本地联调服务提供的文章。',
  status: 'published',
  categoryId: 'contract-category',
  tagIds: [],
  commentCount: 0,
  likeCount: 0,
  viewCount: 0,
  createdAt: publishedAt,
  updatedAt: publishedAt,
  publishedAt,
}

const favoriteCount = database.prepare(
  'SELECT COUNT(*) AS count FROM favorites WHERE article_id = ?',
)
const currentArticle = () => ({
  ...articleSummary,
  favoriteCount: favoriteCount.get(articleId).count,
})
const ok = (data, headers) =>
  globalThis.Response.json({ code: 0, message: 'success', data }, { headers })

async function route(request) {
  const url = new URL(request.url, fixtureOrigin)
  const path = url.pathname
  if (path !== '/api' && !path.startsWith('/api/')) return null
  if (request.headers.authorization) {
    return globalThis.Response.json(
      { code: 40000, message: '真实 API 不接受 Mock 令牌', data: null },
      { status: 400 },
    )
  }

  const favoriteResponse = await favoriteHandler(
    new globalThis.Request(url, { method: request.method, headers: request.headers }),
  )
  if (favoriteResponse) return favoriteResponse
  if (path === '/api/auth/login' && request.method === 'POST') {
    const { username, password } = JSON.parse(await text(request))
    const account = accounts.find(
      (candidate) => candidate.username === username && candidate.password === password,
    )
    if (!account) {
      return globalThis.Response.json(
        { code: 40100, message: '测试凭证无效', data: null },
        { status: 401 },
      )
    }
    const session = randomUUID()
    const { id, displayName, role } = account
    const user = { id, username, displayName, role }
    sessions.set(session, user)
    return ok(user, {
      'Set-Cookie': 'contract_session=' + session + '; Path=/api; HttpOnly; SameSite=Strict',
    })
  }
  if (path === '/api/auth/me') {
    return ok(sessions.get(sessionFrom(request.headers.cookie)) ?? null)
  }
  if (path === '/api/articles') {
    return ok({ items: [currentArticle()], total: 1, page: 1, pageSize: 100 })
  }
  if (path === '/api/articles/' + articleId) {
    return ok({ ...currentArticle(), content: '共享收藏联调内容' })
  }
  if (path === '/api/articles/' + articleId + '/like') return ok({ liked: false, likeCount: 0 })
  if (['/api/categories', '/api/tags', '/api/comments'].includes(path)) return ok([])

  return globalThis.Response.json(
    { code: 40400, message: '联调接口不存在', data: null },
    { status: 404 },
  )
}

const directory = mkdtempSync(join(tmpdir(), 'szu-favorite-contract-'))
try {
  await build({ build: { outDir: directory } })
  const server = await preview({
    build: { outDir: directory },
    preview: { host: '127.0.0.1', port: Number(new URL(fixtureOrigin).port), strictPort: true },
    plugins: [
      {
        name: 'favorite-contract-fixture',
        configurePreviewServer(server) {
          server.middlewares.use((request, response, next) => {
            void route(request)
              .then(async (result) => {
                if (!result) return next()
                response.writeHead(result.status, Object.fromEntries(result.headers))
                response.end(await result.text())
              })
              .catch(next)
          })
        },
      },
    ],
  })
  server.httpServer.once('close', () => {
    database.close()
    rmSync(directory, { recursive: true, force: true })
  })
  process.once('SIGINT', () => server.httpServer.close())
  process.once('SIGTERM', () => server.httpServer.close())
  server.printUrls()
} catch (error) {
  database.close()
  rmSync(directory, { recursive: true, force: true })
  throw error
}
