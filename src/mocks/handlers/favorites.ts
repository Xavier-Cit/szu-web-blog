import type { FavoriteArticle, FavoriteState } from '../../types'
import { getDb, persist } from '../db'
import { defineRoutes, notFound, ok, requireAuth, type MockContext } from '../http'

function favorite(ctx: MockContext, desiredState?: boolean) {
  const { id: userId } = requireAuth(ctx)
  const db = getDb()
  const articleId = ctx.params.id
  const article = db.articles.find((item) => item.id === articleId && item.status === 'published')
  if (!article) throw notFound('文章不存在或未发布')

  const index = db.favorites.findIndex(
    (record) => record.articleId === articleId && record.userId === userId,
  )
  const wasFavorited = index !== -1
  if (desiredState !== undefined && desiredState !== wasFavorited) {
    if (desiredState) {
      db.favorites.push({ userId, articleId })
    } else {
      db.favorites.splice(index, 1)
    }
    article.favoriteCount = db.favorites.filter((record) => record.articleId === articleId).length
    persist()
  }

  return ok<FavoriteState>({
    favorited: desiredState ?? wasFavorited,
    favoriteCount: article.favoriteCount,
  })
}

function listFavorites(ctx: MockContext) {
  const { id: userId } = requireAuth(ctx)
  const { articles, favorites } = getDb()
  const publishedArticles = new Map(
    articles.filter(({ status }) => status === 'published').map((article) => [article.id, article]),
  )
  const items: FavoriteArticle[] = []
  for (const record of [...favorites].reverse()) {
    if (record.userId !== userId) continue
    const article = publishedArticles.get(record.articleId)
    if (article) items.push({ id: article.id, title: article.title })
  }
  return ok(items)
}

export const favoriteRoutes = [
  ...defineRoutes('/favorites', [['GET', '/', listFavorites]]),
  ...defineRoutes('/articles', [
    ['GET', '/:id/favorite', (ctx) => favorite(ctx)],
    ['PUT', '/:id/favorite', (ctx) => favorite(ctx, true)],
    ['DELETE', '/:id/favorite', (ctx) => favorite(ctx, false)],
  ]),
]
