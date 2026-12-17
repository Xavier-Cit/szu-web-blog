import type { ApiResponse, Article, ArticleStatus, ArticleSummary, PaginatedResult } from '../types'
import { ok, request } from './http'

export interface ArticleListParams {
  page?: number
  pageSize?: number
  /** 不传默认只返回已发布文章；草稿列表需要作者登录 */
  status?: ArticleStatus
  categoryId?: string
  tagId?: string
  keyword?: string
}

/** 新建文章入参：由服务端生成 id、时间与各类计数 */
export type CreateArticlePayload = Omit<
  Article,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'publishedAt'
  | 'viewCount'
  | 'likeCount'
  | 'favoriteCount'
  | 'commentCount'
>

/** 更新文章入参：id、作者与计数不允许通过编辑接口修改 */
export type UpdateArticlePayload = Partial<
  Omit<
    Article,
    'id' | 'createdAt' | 'authorId' | 'viewCount' | 'likeCount' | 'favoriteCount' | 'commentCount'
  >
>

/** 文章列表（分页）：默认只返回已发布文章，列表项不含正文 content */
export async function getArticleList(
  params: ArticleListParams = {},
): Promise<ApiResponse<PaginatedResult<ArticleSummary>>> {
  const data = await request<PaginatedResult<ArticleSummary>>('GET', '/articles', {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      status: params.status,
      categoryId: params.categoryId,
      tagId: params.tagId,
      keyword: params.keyword,
    },
  })
  return ok(data)
}

/** 文章详情（含 Markdown 正文）；草稿仅作者本人可读取 */
export async function getArticleById(id: string): Promise<ApiResponse<Article>> {
  const data = await request<Article>('GET', `/articles/${encodeURIComponent(id)}`)
  return ok(data)
}

/** 新建文章（需要作者登录）：status 为 published 时同时写入 publishedAt */
export async function createArticle(payload: CreateArticlePayload): Promise<ApiResponse<Article>> {
  const data = await request<Article>('POST', '/articles', { body: payload })
  return ok(data)
}

/** 更新文章（需要作者登录）；摘要留空时由正文自动截取 */
export async function updateArticle(
  id: string,
  payload: UpdateArticlePayload,
): Promise<ApiResponse<Article>> {
  const data = await request<Article>('PUT', `/articles/${encodeURIComponent(id)}`, {
    body: payload,
  })
  return ok(data)
}

/** 删除文章（需要作者登录）：连带清理评论与点赞 / 收藏记录 */
export async function deleteArticle(id: string): Promise<ApiResponse<null>> {
  await request<null>('DELETE', `/articles/${encodeURIComponent(id)}`)
  return ok(null)
}

/** 发布文章：置 status 为 published 并写入 publishedAt */
export async function publishArticle(id: string): Promise<ApiResponse<Article>> {
  const data = await request<Article>('POST', `/articles/${encodeURIComponent(id)}/publish`)
  return ok(data)
}

/** 撤回为草稿：清空 publishedAt */
export async function unpublishArticle(id: string): Promise<ApiResponse<Article>> {
  const data = await request<Article>('POST', `/articles/${encodeURIComponent(id)}/unpublish`)
  return ok(data)
}

/** 某分类下的已发布文章（不分页，按发布时间倒序） */
export async function getArticlesByCategory(
  categoryId: string,
): Promise<ApiResponse<ArticleSummary[]>> {
  const result = await getArticleList({ categoryId, status: 'published', page: 1, pageSize: 100 })
  return ok(result.data.items)
}

/** 某标签下的已发布文章（不分页，按发布时间倒序） */
export async function getArticlesByTag(tagId: string): Promise<ApiResponse<ArticleSummary[]>> {
  const result = await getArticleList({ tagId, status: 'published', page: 1, pageSize: 100 })
  return ok(result.data.items)
}
