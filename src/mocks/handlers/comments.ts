import type { Comment } from '../../types'
import { getDb, persist } from '../db'
import {
  badRequest,
  defineRoutes,
  notFound,
  ok,
  validation,
  type MockContext,
  type MockRoute,
} from '../http'

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function buildTree(comments: Comment[], parentId: string | null): Comment[] {
  return comments
    .filter((comment) => (comment.parentId ?? null) === parentId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((comment) => ({
      ...comment,
      replies: buildTree(comments, comment.id),
    }))
}

export const commentRoutes: MockRoute[] = defineRoutes('/comments', [
  [
    'GET',
    '/',
    (ctx: MockContext) => {
      const db = getDb()
      const articleId = str(ctx.query.get('articleId'))
      if (!articleId) throw validation('缺少文章 id')
      if (
        !db.articles.some((article) => article.id === articleId && article.status === 'published')
      ) {
        throw notFound('文章不存在或未发布')
      }
      const list = db.comments.filter((comment) => comment.articleId === articleId)
      return ok(buildTree(list, null))
    },
  ],
  [
    'POST',
    '/',
    (ctx: MockContext) => {
      const db = getDb()
      const articleId = str(ctx.body.articleId)
      const content = str(ctx.body.content)
      const authorName = str(ctx.body.authorName)
      const parentId = ctx.body.parentId ? String(ctx.body.parentId) : null

      if (!articleId) throw validation('缺少文章 id')
      if (!authorName) throw validation('请填写昵称')
      if (authorName.length > 30) throw validation('昵称不能超过 30 个字符')
      if (!content) throw validation('评论内容不能为空')
      if (content.length > 500) throw validation('评论不能超过 500 个字符')

      const article = db.articles.find((item) => item.id === articleId)
      if (!article || article.status !== 'published') throw notFound('文章不存在或未发布')

      if (parentId) {
        const parent = db.comments.find(
          (comment) => comment.id === parentId && comment.articleId === articleId,
        )
        if (!parent) throw badRequest('回复的评论不存在')
      }

      const comment: Comment = {
        id: `comment-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        articleId,
        parentId,
        authorName,
        content,
        createdAt: new Date().toISOString(),
      }
      db.comments.push(comment)
      article.commentCount = db.comments.filter((item) => item.articleId === articleId).length
      persist()
      return ok({ ...comment })
    },
  ],
])
