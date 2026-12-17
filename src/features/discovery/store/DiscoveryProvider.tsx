import { useCallback, useEffect, useMemo, type ReactNode } from 'react'
import type { ArticleSummary, Category, Tag } from '../../../types'
import type { CategoryInput, TagInput } from '../data/discoverySource'
import { servicesDiscoverySource } from '../data/servicesDiscoverySource'
import { DiscoveryContext, type DiscoveryContextValue } from './discoveryContext'
import { useAsyncResource } from './useAsyncResource'

/**
 * 数据源注入点：已切换为基于 B 的 `src/services/` 的实现（Mock + localStorage）。
 * 页面与其余 Provider 代码无需改动；后续接真实后端时只改 services 内部即可。
 */
const source = servicesDiscoverySource

export default function DiscoveryProvider({ children }: { children: ReactNode }) {
  const loadCategories = useCallback(() => source.listCategories(), [])
  const loadTags = useCallback(() => source.listTags(), [])
  const loadArticles = useCallback(() => source.listPublishedArticles(), [])

  const { state: categoriesState, reload: reloadCategories } = useAsyncResource<Category[]>(
    loadCategories,
    [],
  )
  const { state: tagsState, reload: reloadTags } = useAsyncResource<Tag[]>(loadTags, [])
  const { state: articlesState, reload: reloadArticles } = useAsyncResource<ArticleSummary[]>(
    loadArticles,
    [],
  )

  const reloadAll = useCallback(async () => {
    await Promise.all([reloadCategories(), reloadTags(), reloadArticles()])
  }, [reloadCategories, reloadTags, reloadArticles])

  // 首次进入时加载一次；reloadAll 的依赖都是稳定引用，不会重复触发
  useEffect(() => {
    void reloadAll()
  }, [reloadAll])

  // 分类 / 标签的 articleCount 是派生字段，写操作后需要同时刷新三份数据
  const refreshAfterTaxonomyChange = useCallback(async () => {
    await Promise.all([reloadCategories(), reloadTags(), reloadArticles()])
  }, [reloadCategories, reloadTags, reloadArticles])

  const createCategory = useCallback(
    async (payload: CategoryInput) => {
      await source.createCategory(payload)
      await refreshAfterTaxonomyChange()
    },
    [refreshAfterTaxonomyChange],
  )

  const updateCategory = useCallback(
    async (id: string, payload: CategoryInput) => {
      await source.updateCategory(id, payload)
      await refreshAfterTaxonomyChange()
    },
    [refreshAfterTaxonomyChange],
  )

  const deleteCategory = useCallback(
    async (id: string) => {
      await source.deleteCategory(id)
      await refreshAfterTaxonomyChange()
    },
    [refreshAfterTaxonomyChange],
  )

  const createTag = useCallback(
    async (payload: TagInput) => {
      await source.createTag(payload)
      await refreshAfterTaxonomyChange()
    },
    [refreshAfterTaxonomyChange],
  )

  const updateTag = useCallback(
    async (id: string, payload: TagInput) => {
      await source.updateTag(id, payload)
      await refreshAfterTaxonomyChange()
    },
    [refreshAfterTaxonomyChange],
  )

  const deleteTag = useCallback(
    async (id: string) => {
      await source.deleteTag(id)
      await refreshAfterTaxonomyChange()
    },
    [refreshAfterTaxonomyChange],
  )

  const value = useMemo<DiscoveryContextValue>(
    () => ({
      categoriesState,
      tagsState,
      articlesState,
      reloadCategories,
      reloadTags,
      reloadArticles,
      reloadAll,
      createCategory,
      updateCategory,
      deleteCategory,
      createTag,
      updateTag,
      deleteTag,
    }),
    [
      categoriesState,
      tagsState,
      articlesState,
      reloadCategories,
      reloadTags,
      reloadArticles,
      reloadAll,
      createCategory,
      updateCategory,
      deleteCategory,
      createTag,
      updateTag,
      deleteTag,
    ],
  )

  return <DiscoveryContext.Provider value={value}>{children}</DiscoveryContext.Provider>
}
