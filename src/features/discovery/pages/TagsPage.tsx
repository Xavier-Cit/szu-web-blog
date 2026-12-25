import { Link, useSearchParams } from 'react-router-dom'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import ArticleList from '../components/ArticleList'
import PageHeader from '../components/PageHeader'
import { useDiscovery } from '../store/useDiscovery'
import { filterArticles, getTagWeight, indexById } from '../utils/selectors'
import styles from './TagsPage.module.css'

const WEIGHT_CLASS = {
  1: styles.weight1,
  2: styles.weight2,
  3: styles.weight3,
} as const

export default function TagsPage() {
  const { tagsState, categoriesState, articlesState, reloadTags, reloadArticles } = useDiscovery()
  const [searchParams, setSearchParams] = useSearchParams()

  const tags = tagsState.data ?? []
  const activeSlug = searchParams.get('tag')
  const activeTag = activeSlug ? (tags.find((tag) => tag.slug === activeSlug) ?? null) : null
  const categoryMap = indexById(categoriesState.data ?? [])
  const tagMap = indexById(tags)
  const articles = filterArticles(articlesState.data ?? [], { tagId: activeTag?.id })
  const maxCount = tags.reduce((max, tag) => Math.max(max, tag.articleCount), 0)

  const handleReset = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('tag')
    setSearchParams(next)
  }

  const renderCloud = () => {
    if (tagsState.status === 'error') {
      return (
        <ErrorState
          message={tagsState.error ?? '加载标签失败'}
          onRetry={() => {
            void reloadTags()
          }}
        />
      )
    }

    if (tagsState.status === 'idle' || tagsState.status === 'loading') {
      return <Skeleton rows={2} />
    }

    if (tags.length === 0) {
      return <Empty title="还没有标签" description="到后台的标签管理里新建第一个标签。" />
    }

    return (
      <ul className={styles.cloud}>
        {tags.map((tag) => {
          const weight = getTagWeight(tag.articleCount, maxCount)
          const isActive = tag.id === activeTag?.id
          return (
            <li key={tag.id}>
              <Link
                className={`${styles.tag} ${WEIGHT_CLASS[weight]} ${isActive ? styles.active : ''}`}
                to={`/tags?tag=${encodeURIComponent(tag.slug)}`}
                aria-current={isActive ? 'true' : undefined}
              >
                #{tag.name}
                <span className={styles.count}>{tag.articleCount}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <section>
      <PageHeader title="标签" description="按标签找文章，字号越大说明这个标签下的文章越多。">
        {activeTag ? (
          <button type="button" className={styles.resetButton} onClick={handleReset}>
            查看全部标签
          </button>
        ) : null}
      </PageHeader>

      {renderCloud()}

      <div className={styles.listSection}>
        <h2 className={styles.listTitle}>
          {activeTag ? `#${activeTag.name} · ${activeTag.articleCount} 篇文章` : '全部文章'}
        </h2>

        <ArticleList
          articles={articles}
          status={articlesState.status}
          error={articlesState.error}
          onRetry={() => {
            void reloadArticles()
          }}
          categoryMap={categoryMap}
          tagMap={tagMap}
          emptyTitle={activeTag ? '这个标签下还没有文章' : '还没有文章'}
          emptyDescription={
            activeTag ? '换个标签试试，或者先取消当前筛选。' : '等博主发布第一篇吧。'
          }
          emptyAction={
            activeTag ? (
              <button type="button" className={styles.resetButton} onClick={handleReset}>
                查看全部标签
              </button>
            ) : undefined
          }
        />
      </div>
    </section>
  )
}
