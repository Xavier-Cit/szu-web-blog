import { createContext } from 'react'
import type { ArticleSummary, AsyncState, Category, Tag } from '../../../types'
import type { CategoryInput, TagInput } from '../data/discoverySource'

/**
 * 发现模块的全局状态：分类、标签、已发布文章三份异步态 + 分类/标签的写操作。
 * 三份数据都供 `/categories`、`/tags`、`/archives`、`/search` 复用，避免每个页面各拉一次。
 */
export interface DiscoveryContextValue {
  categoriesState: AsyncState<Category[]>
  tagsState: AsyncState<Tag[]>
  articlesState: AsyncState<ArticleSummary[]>
  reloadCategories: () => Promise<void>
  reloadTags: () => Promise<void>
  reloadArticles: () => Promise<void>
  reloadAll: () => Promise<void>
  createCategory: (payload: CategoryInput) => Promise<void>
  updateCategory: (id: string, payload: CategoryInput) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  createTag: (payload: TagInput) => Promise<void>
  updateTag: (id: string, payload: TagInput) => Promise<void>
  deleteTag: (id: string) => Promise<void>
}

export const DiscoveryContext = createContext<DiscoveryContextValue | null>(null)
