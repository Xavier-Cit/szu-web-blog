import {
  createCategory as createCategoryRequest,
  createTag as createTagRequest,
  deleteCategory as deleteCategoryRequest,
  deleteTag as deleteTagRequest,
  getArticleList,
  listCategories as listCategoriesRequest,
  listTags as listTagsRequest,
  updateCategory as updateCategoryRequest,
  updateTag as updateTagRequest,
} from '../../../services'
import type { ArticleSummary, Category, Tag } from '../../../types'
import type { CategoryInput, DiscoverySource, TagInput } from './discoverySource'

/**
 * 发现模块数据源：基于 B 的统一服务层（src/services）实现。
 * 页面与 DiscoveryProvider 只依赖 DiscoverySource 接口，不感知底层是 Mock 还是真实后端。
 */
export const servicesDiscoverySource: DiscoverySource = {
  async listCategories(): Promise<Category[]> {
    const response = await listCategoriesRequest()
    return response.data
  },

  async listTags(): Promise<Tag[]> {
    const response = await listTagsRequest()
    return response.data
  },

  async listPublishedArticles(): Promise<ArticleSummary[]> {
    const response = await getArticleList({ status: 'published', page: 1, pageSize: 100 })
    return response.data.items
  },

  async createCategory(payload: CategoryInput): Promise<void> {
    await createCategoryRequest(payload)
  },

  async updateCategory(id: string, payload: CategoryInput): Promise<void> {
    await updateCategoryRequest(id, payload)
  },

  async deleteCategory(id: string): Promise<void> {
    await deleteCategoryRequest(id)
  },

  async createTag(payload: TagInput): Promise<void> {
    await createTagRequest(payload)
  },

  async updateTag(id: string, payload: TagInput): Promise<void> {
    await updateTagRequest(id, payload)
  },

  async deleteTag(id: string): Promise<void> {
    await deleteTagRequest(id)
  },
}
