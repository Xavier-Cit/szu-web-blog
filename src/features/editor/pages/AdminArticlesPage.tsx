import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Modal from '../../../components/Modal'
import Skeleton from '../../../components/Skeleton'
import { useToast } from '../../../components/useToast'
import {
  deleteArticle,
  getArticleList,
  getErrorMessage,
  listCategories,
  listTags,
  publishArticle,
  unpublishArticle,
} from '../../../services'
import { useAuth } from '../../../store/useAuth'
import type { ArticleStatus, ArticleSummary, Category, RequestStatus, Tag } from '../../../types'
import { useDiscovery } from '../../discovery/store/useDiscovery'
import { formatDateTime } from '../utils/format'
import styles from './AdminArticlesPage.module.css'

type TabKey = 'all' | ArticleStatus

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'published', label: '已发布' },
  { key: 'draft', label: '草稿' },
]

const PAGE_SIZE = 6

function parseTab(raw: string | null): TabKey {
  return raw === 'published' || raw === 'draft' ? raw : 'all'
}

function parsePage(raw: string | null): number {
  const page = Number(raw)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export default function AdminArticlesPage() {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const { reloadAll } = useDiscovery()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const tab = parseTab(searchParams.get('tab'))
  const keyword = (searchParams.get('keyword') ?? '').trim()
  const categoryId = searchParams.get('category') ?? ''
  const page = parsePage(searchParams.get('page'))

  const [articles, setArticles] = useState<ArticleSummary[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [status, setStatus] = useState<RequestStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [keywordInput, setKeywordInput] = useState(keyword)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ArticleSummary | null>(null)
  const [deleting, setDeleting] = useState(false)
  const requestIdRef = useRef(0)

  useEffect(() => {
    setKeywordInput(keyword)
  }, [keyword])

  const load = useCallback(async () => {
    requestIdRef.current += 1
    const requestId = requestIdRef.current
    setStatus('loading')
    setError(null)

    try {
      const [publishedRes, draftRes, categoryRes, tagRes] = await Promise.all([
        getArticleList({ status: 'published', page: 1, pageSize: 100 }),
        getArticleList({ status: 'draft', page: 1, pageSize: 100 }),
        listCategories(),
        listTags(),
      ])
      if (requestId !== requestIdRef.current) return
      setArticles([...publishedRes.data.items, ...draftRes.data.items])
      setCategories(categoryRes.data)
      setTags(tagRes.data)
      setStatus('success')
    } catch (err) {
      if (requestId !== requestIdRef.current) return
      setError(getErrorMessage(err, '加载文章列表失败，请稍后重试'))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const categoryName = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  )
  const tagName = useMemo(() => new Map(tags.map((tag) => [tag.id, tag.name])), [tags])

  const counts = useMemo(
    () => ({
      all: articles.length,
      published: articles.filter((article) => article.status === 'published').length,
      draft: articles.filter((article) => article.status === 'draft').length,
      views: articles
        .filter((article) => article.status === 'published')
        .reduce((sum, article) => sum + article.viewCount, 0),
    }),
    [articles],
  )

  const filtered = useMemo(() => {
    const lowerKeyword = keyword.toLowerCase()
    return articles
      .filter((article) => {
        if (tab !== 'all' && article.status !== tab) return false
        if (categoryId && article.categoryId !== categoryId) return false
        if (lowerKeyword) {
          const haystack = `${article.title} ${article.summary}`.toLowerCase()
          if (!haystack.includes(lowerKeyword)) return false
        }
        return true
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [articles, tab, categoryId, keyword])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagedArticles = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const hasFilter = Boolean(keyword || categoryId || tab !== 'all')

  const updateSearch = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
    })
    next.delete('page')
    setSearchParams(next, { replace: true })
  }

  const goToPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams)
    if (nextPage <= 1) next.delete('page')
    else next.set('page', String(nextPage))
    setSearchParams(next, { replace: true })
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateSearch({ keyword: keywordInput.trim() || null })
  }

  const clearFilters = () => {
    setKeywordInput('')
    const next = new URLSearchParams()
    if (tab !== 'all') next.set('tab', tab)
    setSearchParams(next, { replace: true })
  }

  const refreshAll = useCallback(async () => {
    await Promise.all([load(), reloadAll()])
  }, [load, reloadAll])

  const handlePublish = async (article: ArticleSummary) => {
    setBusyId(article.id)
    try {
      await publishArticle(article.id)
      showToast(`《${article.title}》已发布`, { variant: 'success' })
      await refreshAll()
    } catch (err) {
      showToast(getErrorMessage(err, '发布失败，请稍后重试'), { variant: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  const handleUnpublish = async (article: ArticleSummary) => {
    setBusyId(article.id)
    try {
      await unpublishArticle(article.id)
      showToast(`《${article.title}》已撤回为草稿`, { variant: 'success' })
      await refreshAll()
    } catch (err) {
      showToast(getErrorMessage(err, '撤回失败，请稍后重试'), { variant: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteArticle(deleteTarget.id)
      showToast(`《${deleteTarget.title}》已删除`, { variant: 'success' })
      setDeleteTarget(null)
      await refreshAll()
    } catch (err) {
      showToast(getErrorMessage(err, '删除失败，请稍后重试'), { variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      showToast('已退出登录', { variant: 'success' })
      navigate('/login', { replace: true })
    } catch (err) {
      showToast(getErrorMessage(err, '退出登录失败'), { variant: 'error' })
    }
  }

  const loadingFirstScreen = status === 'loading' && articles.length === 0

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>创作后台</p>
          <h1 className={styles.title}>文章管理</h1>
          <p className={styles.subtitle}>管理已发布文章与草稿，支持发布、撤回与删除。</p>
        </div>
        <div className={styles.headerActions}>
          <span className={styles.userChip}>作者：{user?.displayName ?? '—'}</span>
          <button type="button" className={styles.ghostButton} onClick={handleLogout}>
            退出登录
          </button>
          <Link to="/admin/editor" className={styles.primaryButton}>
            写新文章
          </Link>
        </div>
      </header>

      <section className={styles.stats} aria-label="文章统计">
        <div className={styles.statCard}>
          <span className={styles.statValue}>{counts.all}</span>
          <span className={styles.statLabel}>全部文章</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{counts.published}</span>
          <span className={styles.statLabel}>已发布</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{counts.draft}</span>
          <span className={styles.statLabel}>草稿</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{counts.views}</span>
          <span className={styles.statLabel}>已发布文章阅读量</span>
        </div>
      </section>

      <section className={styles.listCard} aria-label="文章列表">
        <div className={styles.toolbar}>
          <div className={styles.tabs} role="tablist" aria-label="按状态筛选">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                className={tab === item.key ? `${styles.tab} ${styles.tabActive}` : styles.tab}
                onClick={() => updateSearch({ tab: item.key === 'all' ? null : item.key })}
              >
                {item.label}
                <span className={styles.tabCount}>{counts[item.key]}</span>
              </button>
            ))}
          </div>

          <form className={styles.filters} onSubmit={handleSearchSubmit}>
            <label className={styles.srOnly} htmlFor="article-search">
              搜索文章标题或摘要
            </label>
            <input
              id="article-search"
              className={styles.searchInput}
              type="search"
              placeholder="搜索标题或摘要…"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
            />
            <label className={styles.srOnly} htmlFor="article-category">
              按分类筛选
            </label>
            <select
              id="article-category"
              className={styles.select}
              value={categoryId}
              onChange={(event) => updateSearch({ category: event.target.value || null })}
            >
              <option value="">全部分类</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <button type="submit" className={styles.ghostButton}>
              搜索
            </button>
            {hasFilter ? (
              <button type="button" className={styles.textButton} onClick={clearFilters}>
                清空筛选
              </button>
            ) : null}
          </form>
        </div>

        {loadingFirstScreen ? (
          <div className={styles.stateBox}>
            <Skeleton rows={4} />
          </div>
        ) : status === 'error' ? (
          <div className={styles.stateBox}>
            <ErrorState message={error ?? '加载失败'} onRetry={() => void load()} />
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.stateBox}>
            {articles.length === 0 ? (
              <Empty
                title="还没有文章"
                description="写下第一篇草稿，保存后会自动出现在这里。"
                action={
                  <Link to="/admin/editor" className={styles.primaryButton}>
                    写第一篇文章
                  </Link>
                }
              />
            ) : (
              <Empty
                title="没有符合条件的文章"
                description="换个关键词或清空筛选条件再试试。"
                action={
                  <button type="button" className={styles.ghostButton} onClick={clearFilters}>
                    清空筛选
                  </button>
                }
              />
            )}
          </div>
        ) : (
          <>
            <div className={styles.listHeader} aria-hidden="true">
              <span>文章</span>
              <span>状态</span>
              <span>分类 / 标签</span>
              <span>更新时间</span>
              <span>操作</span>
            </div>
            <ul className={styles.list}>
              {pagedArticles.map((article) => {
                const busy = busyId === article.id
                const tagNames = article.tagIds
                  .map((id) => tagName.get(id))
                  .filter((name): name is string => Boolean(name))
                return (
                  <li key={article.id} className={styles.row}>
                    <div className={styles.mainInfo}>
                      <Link to={`/admin/editor/${article.id}`} className={styles.articleTitle}>
                        {article.title}
                      </Link>
                      <p className={styles.summary}>{article.summary || '（暂无摘要）'}</p>
                      <p className={styles.mobileMeta}>
                        <span
                          className={
                            article.status === 'published'
                              ? `${styles.badge} ${styles.badgePublished}`
                              : `${styles.badge} ${styles.badgeDraft}`
                          }
                        >
                          {article.status === 'published' ? '已发布' : '草稿'}
                        </span>
                        <span>{categoryName.get(article.categoryId) ?? '未分类'}</span>
                        <span>更新于 {formatDateTime(article.updatedAt)}</span>
                      </p>
                    </div>

                    <div className={styles.cellStatus}>
                      <span
                        className={
                          article.status === 'published'
                            ? `${styles.badge} ${styles.badgePublished}`
                            : `${styles.badge} ${styles.badgeDraft}`
                        }
                      >
                        {article.status === 'published' ? '已发布' : '草稿'}
                      </span>
                    </div>

                    <div className={styles.cellTaxonomy}>
                      <span className={styles.categoryText}>
                        {categoryName.get(article.categoryId) ?? '未分类'}
                      </span>
                      {tagNames.length > 0 ? (
                        <span className={styles.tags}>
                          {tagNames.slice(0, 2).map((name) => (
                            <span key={name} className={styles.tag}>
                              #{name}
                            </span>
                          ))}
                          {tagNames.length > 2 ? (
                            <span className={styles.tagMore}>+{tagNames.length - 2}</span>
                          ) : null}
                        </span>
                      ) : (
                        <span className={styles.muted}>暂无标签</span>
                      )}
                    </div>

                    <div className={styles.cellTime}>
                      <span>{formatDateTime(article.updatedAt)}</span>
                      <span className={styles.muted}>
                        阅读 {article.viewCount} · 评论 {article.commentCount}
                      </span>
                    </div>

                    <div className={styles.actions}>
                      <Link to={`/admin/editor/${article.id}`} className={styles.actionButton}>
                        编辑
                      </Link>
                      {article.status === 'draft' ? (
                        <button
                          type="button"
                          className={styles.actionButton}
                          onClick={() => void handlePublish(article)}
                          disabled={busy}
                        >
                          {busy ? '处理中…' : '发布'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={styles.actionButton}
                          onClick={() => void handleUnpublish(article)}
                          disabled={busy}
                        >
                          {busy ? '处理中…' : '撤回'}
                        </button>
                      )}
                      <button
                        type="button"
                        className={`${styles.actionButton} ${styles.actionDanger}`}
                        onClick={() => setDeleteTarget(article)}
                        disabled={busy}
                      >
                        删除
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>

            {totalPages > 1 ? (
              <nav className={styles.pagination} aria-label="分页">
                <button
                  type="button"
                  className={styles.pageButton}
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  上一页
                </button>
                <span className={styles.pageInfo}>
                  第 {currentPage} / {totalPages} 页 · 共 {filtered.length} 篇
                </span>
                <button
                  type="button"
                  className={styles.pageButton}
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  下一页
                </button>
              </nav>
            ) : null}
          </>
        )}
      </section>

      <Modal
        open={deleteTarget !== null}
        title="删除文章"
        onClose={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        footer={
          <>
            <button
              type="button"
              className={styles.ghostButton}
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              取消
            </button>
            <button
              type="button"
              className={styles.dangerButton}
              onClick={() => void handleDeleteConfirm()}
              disabled={deleting}
            >
              {deleting ? '删除中…' : '确认删除'}
            </button>
          </>
        }
      >
        <p className={styles.modalText}>
          确定要删除《{deleteTarget?.title}》吗？删除后文章及其评论、点赞与收藏记录将无法恢复。
        </p>
      </Modal>
    </div>
  )
}
