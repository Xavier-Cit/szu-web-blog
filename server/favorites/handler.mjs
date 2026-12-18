import { URL } from 'node:url'

const FAVORITE_PATH = /^\/api\/articles\/([^/]+)\/favorite\/?$/
const FAVORITE_LIST_PATH = /^\/api\/favorites\/?$/
const METHODS = ['GET', 'PUT', 'DELETE']

function respond(status, code, message, data = null, headers = {}) {
  return globalThis.Response.json(
    { code, message, data },
    { status, headers: { 'Cache-Control': 'no-store', ...headers } },
  )
}

/**
 * Mount after B's real session integration and SQLite migrations.
 * resolveUserId must read a validated session. The handler returns null for other routes.
 * @param {{
 *   database: import('node:sqlite').DatabaseSync,
 *   resolveUserId(request: Request): string | null | Promise<string | null>,
 *   origin: string
 * }} options
 */
export function createFavoriteHandler({ database, resolveUserId, origin }) {
  const trustedOrigin = new URL(origin).origin
  database.exec('PRAGMA foreign_keys = ON')

  const list = database.prepare(`
    SELECT articles.id, articles.title
    FROM favorites
    JOIN articles ON articles.id = favorites.article_id
    WHERE favorites.user_id = ? AND articles.status = 'published'
    ORDER BY favorites.created_at DESC, favorites.rowid DESC
  `)
  const select = database.prepare(`
    SELECT
      COUNT(favorites.user_id) AS favoriteCount,
      COALESCE(MAX(favorites.user_id = ?), 0) AS favorited
    FROM articles
    LEFT JOIN favorites ON favorites.article_id = articles.id
    WHERE articles.id = ? AND articles.status = 'published'
    GROUP BY articles.id
  `)
  const add = database.prepare(`
    INSERT INTO favorites (user_id, article_id) VALUES (?, ?)
    ON CONFLICT (user_id, article_id) DO NOTHING
  `)
  const remove = database.prepare('DELETE FROM favorites WHERE user_id = ? AND article_id = ?')

  function respondWithState(state) {
    if (!state) return respond(404, 40400, '文章不存在或未发布')
    return respond(200, 0, 'success', {
      favorited: state.favorited === 1,
      favoriteCount: state.favoriteCount,
    })
  }

  return async function handleFavorite(request) {
    const { pathname } = new URL(request.url)
    const { method } = request
    if (FAVORITE_LIST_PATH.test(pathname)) {
      if (method !== 'GET') {
        return respond(405, 40000, '不支持该请求方法', null, { Allow: 'GET' })
      }
      const userId = await resolveUserId(request)
      if (!userId) return respond(401, 40100, '请先登录')
      return respond(200, 0, 'success', list.all(userId))
    }

    const match = FAVORITE_PATH.exec(pathname)
    if (!match) return null

    if (!METHODS.includes(method)) {
      return respond(405, 40000, '不支持该请求方法', null, { Allow: METHODS.join(', ') })
    }

    let articleId
    try {
      articleId = decodeURIComponent(match[1])
    } catch {
      return respond(400, 40000, '文章 ID 格式错误')
    }

    const userId = await resolveUserId(request)
    if (!userId) return respond(401, 40100, '请先登录')

    if (method === 'GET') return respondWithState(select.get(userId, articleId))
    if (request.headers.get('Origin') !== trustedOrigin) {
      return respond(403, 40300, '请求来源无效')
    }

    let state
    database.exec('BEGIN IMMEDIATE')
    try {
      state = select.get(userId, articleId)
      if (state) {
        const statement = method === 'PUT' ? add : remove
        statement.run(userId, articleId)
        state = select.get(userId, articleId)
      }
      database.exec('COMMIT')
    } catch (error) {
      database.exec('ROLLBACK')
      throw error
    }
    return respondWithState(state)
  }
}
