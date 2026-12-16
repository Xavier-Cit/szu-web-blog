import type { ArticleSummary, Category, Tag } from '../../../types'
import { demoArticles, demoCategories, demoTags } from './demoContent'
import type { CategoryInput, DiscoverySource, TagInput } from './discoverySource'

/**
 * 发现模块的本地数据源实现（成员 C，临时）。
 *
 * - 数据落在 `localStorage`，键名带 `discovery-demo` 前缀，与 B 的数据层键名隔离；
 * - 存储不可用（隐私模式等）时自动降级为内存态，页面仍可演示；
 * - 人工加上 220ms 延迟，让加载态 / 骨架屏在演示时真的能看到。
 *
 * 替换方式：B 的 `src/services/` 就绪后，新建 `remoteDiscoverySource.ts` 实现
 * 同一个 `DiscoverySource` 接口，然后只改 `DiscoveryProvider` 里的一行注入。
 */

const STORAGE_KEY = 'szu-web-blog:discovery-demo:v1'
const NETWORK_DELAY = 220

interface PersistedState {
  categories: Category[]
  tags: Tag[]
  articles: ArticleSummary[]
}

let memoryState: PersistedState | null = null

function createInitialState(): PersistedState {
  return {
    categories: demoCategories.map((category) => ({ ...category })),
    tags: demoTags.map((tag) => ({ ...tag })),
    articles: demoArticles.map((article) => ({ ...article, tagIds: [...article.tagIds] })),
  }
}

function cloneState(state: PersistedState): PersistedState {
  return {
    categories: state.categories.map((category) => ({ ...category })),
    tags: state.tags.map((tag) => ({ ...tag })),
    articles: state.articles.map((article) => ({ ...article, tagIds: [...article.tagIds] })),
  }
}

function isPersistedState(value: unknown): value is PersistedState {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<PersistedState>
  return (
    Array.isArray(candidate.categories) &&
    Array.isArray(candidate.tags) &&
    Array.isArray(candidate.articles)
  )
}

function readState(): PersistedState {
  if (memoryState) return memoryState

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isPersistedState(parsed)) {
        memoryState = parsed
        return parsed
      }
    }
  } catch (error) {
    console.warn('[discovery] 读取本地数据失败，已降级为内存态', error)
  }

  memoryState = createInitialState()
  return memoryState
}

function writeState(state: PersistedState): void {
  memoryState = state
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.warn('[discovery] 保存失败，仅保留在内存中', error)
  }
}

function delay(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, NETWORK_DELAY)
  })
}

function withArticleCounts(state: PersistedState): { categories: Category[]; tags: Tag[] } {
  const categories = state.categories.map((category) => ({
    ...category,
    articleCount: state.articles.filter((article) => article.categoryId === category.id).length,
  }))
  const tags = state.tags.map((tag) => ({
    ...tag,
    articleCount: state.articles.filter((article) => article.tagIds.includes(tag.id)).length,
  }))
  return { categories, tags }
}

function nextId(prefix: string, items: { id: string }[]): string {
  const usedIds = new Set(items.map((item) => item.id))
  let index = items.length + 1
  while (usedIds.has(`${prefix}-${index}`)) {
    index += 1
  }
  return `${prefix}-${index}`
}

function normalizeSlug(
  items: { id: string; slug: string }[],
  rawSlug: string,
  currentId?: string,
): string {
  const slug = rawSlug.trim().toLowerCase()
  if (!slug) throw new Error('slug 不能为空')
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('slug 只能包含小写字母、数字和连字符')
  const conflict = items.some((item) => item.slug === slug && item.id !== currentId)
  if (conflict) throw new Error(`slug「${slug}」已被占用，请换一个`)
  return slug
}

export const localDiscoverySource: DiscoverySource = {
  async listCategories() {
    await delay()
    return withArticleCounts(readState()).categories
  },

  async listTags() {
    await delay()
    return withArticleCounts(readState()).tags
  },

  async listPublishedArticles() {
    await delay()
    return readState()
      .articles.filter((article) => article.status === 'published')
      .map((article) => ({ ...article, tagIds: [...article.tagIds] }))
      .sort((a, b) => (b.publishedAt ?? b.createdAt).localeCompare(a.publishedAt ?? a.createdAt))
  },

  async createCategory(payload: CategoryInput) {
    await delay()
    const state = cloneState(readState())
    const name = payload.name.trim()
    if (!name) throw new Error('分类名称不能为空')
    const slug = normalizeSlug(state.categories, payload.slug)
    state.categories.push({
      id: nextId('cat', state.categories),
      name,
      slug,
      description: payload.description?.trim() || undefined,
      articleCount: 0,
      createdAt: new Date().toISOString(),
    })
    writeState(state)
  },

  async updateCategory(id: string, payload: CategoryInput) {
    await delay()
    const state = cloneState(readState())
    const target = state.categories.find((category) => category.id === id)
    if (!target) throw new Error('分类不存在或已被删除')
    const name = payload.name.trim()
    if (!name) throw new Error('分类名称不能为空')

    target.name = name
    target.slug = normalizeSlug(state.categories, payload.slug, id)
    target.description = payload.description?.trim() || undefined
    writeState(state)
  },

  async deleteCategory(id: string) {
    await delay()
    const state = cloneState(readState())
    const target = state.categories.find((category) => category.id === id)
    if (!target) throw new Error('分类不存在或已被删除')

    const affected = state.articles.filter((article) => article.categoryId === id).length
    if (affected > 0) {
      throw new Error(`「${target.name}」下还有 ${affected} 篇文章，请先迁移文章再删除`)
    }

    state.categories = state.categories.filter((category) => category.id !== id)
    writeState(state)
  },

  async createTag(payload: TagInput) {
    await delay()
    const state = cloneState(readState())
    const name = payload.name.trim()
    if (!name) throw new Error('标签名称不能为空')
    const slug = normalizeSlug(state.tags, payload.slug)
    state.tags.push({
      id: nextId('tag', state.tags),
      name,
      slug,
      articleCount: 0,
      createdAt: new Date().toISOString(),
    })
    writeState(state)
  },

  async updateTag(id: string, payload: TagInput) {
    await delay()
    const state = cloneState(readState())
    const target = state.tags.find((tag) => tag.id === id)
    if (!target) throw new Error('标签不存在或已被删除')
    const name = payload.name.trim()
    if (!name) throw new Error('标签名称不能为空')

    target.name = name
    target.slug = normalizeSlug(state.tags, payload.slug, id)
    writeState(state)
  },

  async deleteTag(id: string) {
    await delay()
    const state = cloneState(readState())
    const target = state.tags.find((tag) => tag.id === id)
    if (!target) throw new Error('标签不存在或已被删除')

    const affected = state.articles.filter((article) => article.tagIds.includes(id)).length
    if (affected > 0) {
      throw new Error(`「${target.name}」已被 ${affected} 篇文章使用，请先解除关联再删除`)
    }

    state.tags = state.tags.filter((tag) => tag.id !== id)
    writeState(state)
  },
}