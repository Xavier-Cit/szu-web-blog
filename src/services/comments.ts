import type { ApiResponse, Article, Comment } from '../types'
import { ok, request } from './http'

export interface CreateCommentPayload {
  articleId: string
  parentId: string | null
  authorName: string
  content: string
}

/** 评论列表：返回顶层评论，子评论放在 replies 中（支持多级回复），按时间正序 */
export async function listComments(articleId: string): Promise<ApiResponse<Comment[]>> {
  const data = await request<Comment[]>('GET', '/comments', { params: { articleId } })
  return ok(data)
}

/** 发表评论 / 回复：访客可匿名发表，authorName 为展示昵称 */
export async function createComment(payload: CreateCommentPayload): Promise<ApiResponse<Comment>> {
  const data = await request<Comment>('POST', '/comments', { body: payload })
  return ok(data)
}

/** 点赞 / 取消点赞：返回更新后的文章（likeCount 已同步） */
export async function toggleLike(articleId: string): Promise<ApiResponse<Article>> {
  const data = await request<Article>('POST', `/articles/${encodeURIComponent(articleId)}/like`)
  return ok(data)
}

/** 收藏 / 取消收藏：返回更新后的文章（favoriteCount 已同步） */
export async function toggleFavorite(articleId: string): Promise<ApiResponse<Article>> {
  const data = await request<Article>('POST', `/articles/${encodeURIComponent(articleId)}/favorite`)
  return ok(data)
}
