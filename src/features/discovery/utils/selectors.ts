import type { ArticleSummary } from '../../../types'

/**
 * 发现模块的纯函数工具（无 React、无副作用，可直接被单元测试覆盖）。
 * 约定：所有函数都返回新数组，不修改入参。
 */

export interface ArticleFilter {
  keyword?: string
  categoryId?: string
  tagId?: string
}

export type ArticleSort = 'latest' | 'oldest' | 'popular'

/** 排序用的时间基准：优先已发布时间，草稿等场景退回创建时间 */
export function getArticleDate(article: ArticleSummary): string {
  return article.publishedAt ?? article.createdAt
}

/** 把数组转成 id → 实体 的映射，供列表渲染时按 id 取分类 / 标签 */
export function indexById<T extends { id: string }>(items: T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]))
}

/** ISO 时间 → 2026-12-08 */
export function formatDate(iso: string): string {
  return iso.slice(0, 10)
}

export function sortArticles(articles: ArticleSummary[], sort: ArticleSort): ArticleSummary[] {
  const sorted = [...articles]
  if (sort === 'popular') {
    return sorted.sort((a, b) => b.viewCount - a.viewCount)
  }
  const direction = sort === 'oldest' ? 1 : -1
  return sorted.sort(
    (a, b) => direction * getArticleDate(a).localeCompare(getArticleDate(b)),
  )
}

export function filterArticles(
  articles: ArticleSummary[],
  filter: ArticleFilter,
): ArticleSummary[] {
  const keyword = filter.keyword?.trim().toLowerCase() ?? ''

  return articles.filter((article) => {
    if (filter.categoryId && article.categoryId !== filter.categoryId) return false
    if (filter.tagId && !article.tagIds.includes(filter.tagId)) return false

    if (keyword) {
      const haystack = `${article.title} ${article.summary}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }

    return true
  })
}

export function getArticlesByCategory(
  articles: ArticleSummary[],
  categoryId: string,
): ArticleSummary[] {
  return filterArticles(articles, { categoryId })
}

export function getArticlesByTag(articles: ArticleSummary[], tagId: string): ArticleSummary[] {
  return filterArticles(articles, { tagId })
}

export interface ArchiveMonth {
  /** 两位月份，用作 key：`03` */
  key: string
  /** 展示文案：`3 月` */
  label: string
  articles: ArticleSummary[]
}

export interface ArchiveYear {
  year: string
  count: number
  months: ArchiveMonth[]
}

/** 按「年 → 月」倒序分组，用于归档页时间轴 */
export function buildArchiveGroups(articles: ArticleSummary[]): ArchiveYear[] {
  const sorted = sortArticles(articles, 'latest')
  const years: ArchiveYear[] = []

  for (const article of sorted) {
    const date = getArticleDate(article)
    const year = date.slice(0, 4)
    const month = date.slice(5, 7)

    let yearGroup = years.find((item) => item.year === year)
    if (!yearGroup) {
      yearGroup = { year, count: 0, months: [] }
      years.push(yearGroup)
    }

    let monthGroup = yearGroup.months.find((item) => item.key === month)
    if (!monthGroup) {
      monthGroup = { key: month, label: `${Number(month)} 月`, articles: [] }
      yearGroup.months.push(monthGroup)
    }

    monthGroup.articles.push(article)
    yearGroup.count += 1
  }

  years.forEach((yearGroup) => {
    yearGroup.months.sort((a, b) => b.key.localeCompare(a.key))
  })

  return years
}

/** 标签云的字号分档：按文章数把权重映射到 1~3 档，避免个别标签撑破布局 */
export function getTagWeight(articleCount: number, maxCount: number): 1 | 2 | 3 {
  if (maxCount <= 0) return 1
  const ratio = articleCount / maxCount
  if (ratio >= 0.66) return 3
  if (ratio >= 0.33) return 2
  return 1
}