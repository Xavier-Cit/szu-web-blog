import type { ApiResponse, Category, Tag } from '../types'
import { ok, request } from './http'

/** 新建 / 编辑分类入参（与发现模块 CategoryInput 结构一致） */
export interface CategoryInput {
  name: string
  slug: string
  description?: string
}

/** 新建 / 编辑标签入参（与发现模块 TagInput 结构一致） */
export interface TagInput {
  name: string
  slug: string
}

/** 分类列表：articleCount 由服务端按已发布文章实时计算 */
export async function listCategories(): Promise<ApiResponse<Category[]>> {
  const data = await request<Category[]>('GET', '/categories')
  return ok(data)
}

/** 标签列表：articleCount 由服务端按已发布文章实时计算 */
export async function listTags(): Promise<ApiResponse<Tag[]>> {
  const data = await request<Tag[]>('GET', '/tags')
  return ok(data)
}

/** 新建分类（需要作者登录） */
export async function createCategory(payload: CategoryInput): Promise<ApiResponse<Category>> {
  const data = await request<Category>('POST', '/categories', { body: payload })
  return ok(data)
}

/** 更新分类（需要作者登录） */
export async function updateCategory(
  id: string,
  payload: CategoryInput,
): Promise<ApiResponse<Category>> {
  const data = await request<Category>('PUT', `/categories/${encodeURIComponent(id)}`, {
    body: payload,
  })
  return ok(data)
}

/** 删除分类（需要作者登录）：分类下仍有文章时服务端拒绝 */
export async function deleteCategory(id: string): Promise<ApiResponse<null>> {
  await request<null>('DELETE', `/categories/${encodeURIComponent(id)}`)
  return ok(null)
}

/** 新建标签（需要作者登录） */
export async function createTag(payload: TagInput): Promise<ApiResponse<Tag>> {
  const data = await request<Tag>('POST', '/tags', { body: payload })
  return ok(data)
}

/** 更新标签（需要作者登录） */
export async function updateTag(id: string, payload: TagInput): Promise<ApiResponse<Tag>> {
  const data = await request<Tag>('PUT', `/tags/${encodeURIComponent(id)}`, { body: payload })
  return ok(data)
}

/** 删除标签（需要作者登录）：仍被文章使用时服务端拒绝 */
export async function deleteTag(id: string): Promise<ApiResponse<null>> {
  await request<null>('DELETE', `/tags/${encodeURIComponent(id)}`)
  return ok(null)
}
