import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import ArticleList from '../components/ArticleList'
import PageHeader from '../components/PageHeader'
import { useDiscovery } from '../store/useDiscovery'
import {
  filterArticles,
  indexById,
  sortArticles,
  type ArticleSort,
} from '../utils/selectors'
import styles from './SearchPage.module.css'

/** 输入后多久写入 URL：太短会频繁触发，太长手感迟钝 */
const DEBOUNCE_DELAY = 300

export default function SearchPage() {
  const { articlesState, categoriesState, tagsState, reloadArticles } = useDiscovery()
  const [searchParams, setSearchParams] = useSearchParams()

  const queryInUrl = searchParams.get('q') ?? ''
  const [keyword, setKeyword] = useState(queryInUrl)
  const [sort, setSort] = useState<ArticleSort>('latest')

  // 用 useMemo 固定引用：下面多个 useMemo 以它为依赖，直接写 `?? []` 会导致每次渲染都重算
  const articles = useMemo(() => articlesState.data ?? [], [articlesState.data])
  const categoryMap = useMemo(
    () => indexById(categoriesState.data ?? []),
    [categoriesState.data],
  )
  const tagMap = useMemo(() => indexById(tagsState.data ?? []), [tagsState.data])

  // 地址栏变化（前进 / 后退、别人分享的链接）时回填输入框
  useEffect(() => {
    setKeyword(queryInUrl)
  }, [queryInUrl])

  // 输入防抖后写回 URL，使搜索结果可以直接分享 / 刷新保留
  useEffect(() => {
    if (keyword === queryInUrl) return

    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams)
      const trimmed = keyword.trim()
      if (trimmed) {
        next.set('q', trimmed)
      } else {
        next.delete('q')
      }
      setSearchParams(next, { replace: true })
    }, DEBOUNCE_DELAY)

    return () => window.clearTimeout(timer)
  }, [keyword, queryInUrl, searchParams, setSearchParams])

  const results = useMemo(
    () => sortArticles(filterArticles(articles, { keyword: queryInUrl }), sort),
    [articles, queryInUrl, sort],
  )

  const suggestions = useMemo(
    () =>
      sortArticles(articles, 'popular')
        .flatMap((article) => article.tagIds)
        .filter((tagId, index, all) => all.indexOf(tagId) === index)
        .slice(0, 4)
        .map((tagId) => tagMap.get(tagId))
        .filter((tag) => tag !== undefined),
    [articles, tagMap],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = new URLSearchParams(searchParams)
    const trimmed = keyword.trim()
    if (trimmed) {
      next.set('q', trimmed)
    } else {
      next.delete('q')
    }
    setSearchParams(next, { replace: true })
  }

  const handleClear = () => {
    setKeyword('')
    const next = new URLSearchParams(searchParams)
    next.delete('q')
    setSearchParams(next, { replace: true })
  }

  const handleSuggestion = (tagId: string) => {
    const tag = tagMap.get(tagId)
    if (tag) setKeyword(tag.name)
  }

  return (
    <section>
      <PageHeader title="搜索" description="输入关键词，在标题与摘要中查找文章。" />

      <form className={styles.searchBox} onSubmit={handleSubmit} role="search">
        <label className={styles.label} htmlFor="search-input">
          关键词
        </label>
        <div className={styles.inputRow}>
          <input
            id="search-input"
            className={styles.input}
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="例如：React、复盘、构建"
            autoComplete="off"
          />
          {keyword ? (
            <button type="button" className={styles.clearButton} onClick={handleClear}>
              清空
            </button>
          ) : null}
          <button type="submit" className={styles.submitButton}>
            搜索
          </button>
        </div>

        {suggestions.length > 0 && !queryInUrl ? (
          <div className={styles.suggestions}>
            <span className={styles.suggestionsLabel}>热门标签：</span>
            {suggestions.map((tag) => (
              <button
                key={tag.id}
                type="button"
                className={styles.suggestion}
                onClick={() => handleSuggestion(tag.id)}
              >
                #{tag.name}
              </button>
            ))}
          </div>
        ) : null}
      </form>

      <div className={styles.resultBar}>
        <p className={styles.resultCount}>
          {articlesState.status === 'idle' || articlesState.status === 'loading' ? (
            '正在搜索…'
          ) : queryInUrl ? (
            <>
              「<strong>{queryInUrl}</strong>」共找到 <strong>{results.length}</strong> 篇文章
            </>
          ) : (
            '还没有输入关键词，先看看全部文章。'
          )}
        </p>
        <label className={styles.sortLabel}>
          排序
          <select
            className={styles.sortSelect}
            value={sort}
            onChange={(event) => setSort(event.target.value as ArticleSort)}
          >
            <option value="latest">最新发布</option>
            <option value="oldest">最早发布</option>
            <option value="popular">浏览最多</option>
          </select>
        </label>
      </div>

      <ArticleList
        articles={results}
        status={articlesState.status}
        error={articlesState.error}
        onRetry={() => {
          void reloadArticles()
        }}
        categoryMap={categoryMap}
        tagMap={tagMap}
        emptyTitle={queryInUrl ? `没有找到与「${queryInUrl}」相关的文章` : '还没有文章'}
        emptyDescription={
          queryInUrl ? '试试更短的关键词，或者换个说法再搜一次。' : '等博主发布第一篇吧。'
        }
        emptyAction={
          queryInUrl ? (
            <button type="button" className={styles.clearButton} onClick={handleClear}>
              清空关键词
            </button>
          ) : undefined
        }
      />
    </section>
  )
}