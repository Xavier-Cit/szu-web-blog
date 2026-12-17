import type { Article, ArticleStatus, ArticleSummary, PaginatedResult } from '../../types'
import { getDb, persist } from '../db'
import {
  defineRoutes,
  notFound,
  ok,
  parsePaging,
  requireAuthor,
  validation,
  type MockContext,
  type MockRoute,
} from '../http'
import type { DbShape } from '../schema'

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** 去掉 Markdown 标记，得到纯文本 */
function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/^-{3,}$/gm, ' ')
    .trim()
}

/** 摘要留空时由正文自动截取（约 120 字） */
function autoSummary(content: string): string {
  const text = stripMarkdown(content).replace(/\s+/g, ' ')
  return text.length > 120 ? `${text.slice(0, 120)}…` : text
}

function cloneArticle(article: Article): Article {
  return { ...article, tagIds: [...article.tagIds] }
}

/** 列表只返回摘要字段，避免把正文一起带出 */
function toSummary(article: Article): ArticleSummary {
  return {
    id: article.id,
    title: article.title,
    summary: article.summary,
    coverUrl: article.coverUrl,
    status: article.status,
    authorId: article.authorId,
    categoryId: article.categoryId,
    tagIds: [...article.tagIds],
    viewCount: article.viewCount,
    likeCount: article.likeCount,
    favoriteCount: article.favoriteCount,
    commentCount: article.commentCount,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    publishedAt: article.publishedAt,
  }
}

function sortTime(article: Article): string {
  return article.publishedAt ?? article.createdAt
}

function findArticle(db: DbShape, id: string): Article {
  const article = db.articles.find((item) => item.id === id)
  if (!article) throw notFound('文章不存在')
  return article
}

function nextArticleId(db: DbShape): string {
  const used = new Set(db.articles.map((article) => article.id))
  let id = `article-${Date.now().toString(36)}`
  let index = 1
  while (used.has(id)) {
    id = `article-${Date.now().toString(36)}-${index}`
    index += 1
  }
  return id
}

function normalizeTagIds(db: DbShape, raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const tagIds: string[] = []
  for (const value of raw) {
    if (
      typeof value === 'string' &&
      db.tags.some((tag) => tag.id === value) &&
      !tagIds.includes(value)
    ) {
      tagIds.push(value)
    }
  }
  return tagIds
}

function validateTitle(raw: unknown): string {
  const title = str(raw)
  if (!title) throw validation('请输入文章标题')
  if (title.length > 100) throw validation('标题不能超过 100 个字符')
  return title
}

function validateSummary(raw: unknown, content: string): string {
  const summary = str(raw)
  if (summary.length > 300) throw validation('摘要不能超过 300 个字符')
  return summary || autoSummary(content)
}

function requireCategory(db: DbShape, raw: unknown): string {
  const categoryId = str(raw)
  if (!categoryId) throw validation('请选择文章分类')
  if (!db.categories.some((category) => category.id === categoryId)) {
    throw validation('所选分类不存在')
  }
  return categoryId
}

export const articleRoutes: MockRoute[] = defineRoutes('/articles', [
  // ───────────── 文章列表（默认只返回已发布；草稿需要作者登录） ─────────────
  [
    'GET',
    '/',
    (ctx: MockContext) => {
      const db = getDb()
      const { page, pageSize } = parsePaging(ctx.query, 10)
      const statusParam = ctx.query.get('status')
      if (statusParam !== null && statusParam !== 'draft' && statusParam !== 'published') {
        throw validation('status 参数不合法')
      }
      const status: ArticleStatus = statusParam === 'draft' ? 'draft' : 'published'
      if (status === 'draft') requireAuthor(ctx)

      const categoryId = ctx.query.get('categoryId') ?? ''
      const tagId = ctx.query.get('tagId') ?? ''
      const keyword = (ctx.query.get('keyword') ?? '').trim().toLowerCase()

      const filtered = db.articles
        .filter((article) => {
          if (article.status !== status) return false
          if (categoryId && article.categoryId !== categoryId) return false
          if (tagId && !article.tagIds.includes(tagId)) return false
          if (keyword) {
            const haystack = `${article.title} ${article.summary} ${article.content}`.toLowerCase()
            if (!haystack.includes(keyword)) return false
          }
          return true
        })
        .sort(
          (a, b) =>
            sortTime(b).localeCompare(sortTime(a)) || b.updatedAt.localeCompare(a.updatedAt),
        )

      const total = filtered.length
      const start = (page - 1) * pageSize
      const items = filtered.slice(start, start + pageSize).map(toSummary)
      const result: PaginatedResult<ArticleSummary> = { items, total, page, pageSize }
      return ok(result)
    },
  ],

  // ───────────── 创建文章（作者） ─────────────
  [
    'POST',
    '/',
    (ctx: MockContext) => {
      const db = getDb()
      const user = requireAuthor(ctx)
      const body = ctx.body

      const title = validateTitle(body.title)
      const content = typeof body.content === 'string' ? body.content : ''
      const summary = validateSummary(body.summary, content)
      const categoryId = requireCategory(db, body.categoryId)
      const tagIds = normalizeTagIds(db, body.tagIds)
      const status: ArticleStatus = body.status === 'published' ? 'published' : 'draft'
      const coverUrl = str(body.coverUrl) || undefined
      const now = new Date().toISOString()

      const article: Article = {
        id: nextArticleId(db),
        title,
        summary,
        content,
        coverUrl,
        status,
        authorId: user.id,
        categoryId,
        tagIds,
        viewCount: 0,
        likeCount: 0,
        favoriteCount: 0,
        commentCount: 0,
        createdAt: now,
        updatedAt: now,
        publishedAt: status === 'published' ? now : undefined,
      }
      db.articles.unshift(article)
      persist()
      return ok(cloneArticle(article))
    },
  ],

  // ───────────── 更新文章（作者） ─────────────
  [
    'PUT',
    '/:id',
    (ctx: MockContext) => {
      const db = getDb()
      requireAuthor(ctx)
      const article = findArticle(db, ctx.params.id)
      const body = ctx.body

      if (body.title !== undefined) article.title = validateTitle(body.title)
      if (typeof body.content === 'string') article.content = body.content
      if (body.summary !== undefined) {
        article.summary = validateSummary(body.summary, article.content)
      }
      if (body.coverUrl !== undefined) {
        article.coverUrl = str(body.coverUrl) || undefined
      }
      if (body.categoryId !== undefined) {
        article.categoryId = requireCategory(db, body.categoryId)
      }
      if (body.tagIds !== undefined) {
        article.tagIds = normalizeTagIds(db, body.tagIds)
      }
      if (body.status === 'published' || body.status === 'draft') {
        if (body.status === 'published' && article.status !== 'published') {
          article.publishedAt = new Date().toISOString()
        }
        if (body.status === 'draft') {
          article.publishedAt = undefined
        }
        article.status = body.status
      }
      article.updatedAt = new Date().toISOString()
      persist()
      return ok(cloneArticle(article))
    },
  ],

  // ───────────── 发布 / 撤回 ─────────────
  [
    'POST',
    '/:id/publish',
    (ctx: MockContext) => {
      const db = getDb()
      requireAuthor(ctx)
      const article = findArticle(db, ctx.params.id)
      const now = new Date().toISOString()
      if (article.status !== 'published') {
        article.status = 'published'
        article.publishedAt = now
      }
      article.updatedAt = now
      persist()
      return ok(cloneArticle(article))
    },
  ],
  [
    'POST',
    '/:id/unpublish',
    (ctx: MockContext) => {
      const db = getDb()
      requireAuthor(ctx)
      const article = findArticle(db, ctx.params.id)
      article.status = 'draft'
      article.publishedAt = undefined
      article.updatedAt = new Date().toISOString()
      persist()
      return ok(cloneArticle(article))
    },
  ],

  // ───────────── 点赞 / 收藏（访客可操作，按当前浏览器记录切换状态） ─────────────
  [
    'POST',
    '/:id/like',
    (ctx: MockContext) => {
      const db = getDb()
      const article = findArticle(db, ctx.params.id)
      const index = db.likedArticleIds.indexOf(article.id)
      if (index >= 0) {
        db.likedArticleIds.splice(index, 1)
        article.likeCount = Math.max(0, article.likeCount - 1)
      } else {
        db.likedArticleIds.push(article.id)
        article.likeCount += 1
      }
      persist()
      return ok(cloneArticle(article))
    },
  ],
  [
    'POST',
    '/:id/favorite',
    (ctx: MockContext) => {
      const db = getDb()
      const article = findArticle(db, ctx.params.id)
      const index = db.favoriteArticleIds.indexOf(article.id)
      if (index >= 0) {
        db.favoriteArticleIds.splice(index, 1)
        article.favoriteCount = Math.max(0, article.favoriteCount - 1)
      } else {
        db.favoriteArticleIds.push(article.id)
        article.favoriteCount += 1
      }
      persist()
      return ok(cloneArticle(article))
    },
  ],

  // ───────────── 文章详情 ─────────────
  [
    'GET',
    '/:id',
    (ctx: MockContext) => {
      const db = getDb()
      const article = findArticle(db, ctx.params.id)
      if (article.status === 'draft') {
        const user = requireAuthor(ctx)
        if (article.authorId !== user.id) throw notFound('文章不存在')
      }
      return ok(cloneArticle(article))
    },
  ],

  // ───────────── 删除文章（作者）：连带清理评论与互动记录 ─────────────
  [
    'DELETE',
    '/:id',
    (ctx: MockContext) => {
      const db = getDb()
      requireAuthor(ctx)
      const article = findArticle(db, ctx.params.id)
      db.articles = db.articles.filter((item) => item.id !== article.id)
      db.comments = db.comments.filter((comment) => comment.articleId !== article.id)
      db.likedArticleIds = db.likedArticleIds.filter((id) => id !== article.id)
      db.favoriteArticleIds = db.favoriteArticleIds.filter((id) => id !== article.id)
      persist()
      return ok(null)
    },
  ],
])
