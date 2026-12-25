import type { ArticleSummary, Category, Tag } from '../../../types'

/** 新建 / 编辑分类时的入参：articleCount 与 createdAt 由数据层维护，不由表单传入 */
export interface CategoryInput {
  name: string
  slug: string
  description?: string
}

/** 新建 / 编辑标签时的入参 */
export interface TagInput {
  name: string
  slug: string
}

/**
 * 发现模块的数据源契约（成员 C 使用）。
 *
 * 为什么存在这一层：`src/services/` 由成员 B 实现，目前尚未落地。
 * 发现模块的页面与 `DiscoveryProvider` 只依赖本接口，不直接依赖具体实现，
 * 因此 B 的请求层就绪后，只需把 `localDiscoverySource` 换成基于 `src/services` 的实现，
 * 页面与 Provider 一行都不用改。
 *
 * 约定（见 docs/api-contract.md）：
 * - 只返回 `status === 'published'` 的文章，草稿不出现在前台；
 * - 分类 / 标签的 `articleCount` 由实现侧按当前文章数据计算，保证与实际一致；
 * - 失败时抛出 `Error`，`message` 直接面向用户展示。
 */
export interface DiscoverySource {
  listCategories(): Promise<Category[]>
  listTags(): Promise<Tag[]>
  listPublishedArticles(): Promise<ArticleSummary[]>
  createCategory(payload: CategoryInput): Promise<void>
  updateCategory(id: string, payload: CategoryInput): Promise<void>
  deleteCategory(id: string): Promise<void>
  createTag(payload: TagInput): Promise<void>
  updateTag(id: string, payload: TagInput): Promise<void>
  deleteTag(id: string): Promise<void>
}
