import { Link, useSearchParams } from 'react-router-dom'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import PageHeader from '../components/PageHeader'
import { useDiscovery } from '../store/useDiscovery'
import { buildArchiveGroups, formatDate, getArticleDate } from '../utils/selectors'
import styles from './ArchivesPage.module.css'

export default function ArchivesPage() {
  const { articlesState, reloadArticles } = useDiscovery()
  const [searchParams, setSearchParams] = useSearchParams()

  const articles = articlesState.data ?? []
  const groups = buildArchiveGroups(articles)
  const activeYear = searchParams.get('year')
  const visibleGroups = activeYear ? groups.filter((group) => group.year === activeYear) : groups

  const selectYear = (year: string | null) => {
    const next = new URLSearchParams(searchParams)
    if (year) {
      next.set('year', year)
    } else {
      next.delete('year')
    }
    setSearchParams(next)
  }

  const renderContent = () => {
    if (articlesState.status === 'error') {
      return (
        <ErrorState
          message={articlesState.error ?? '加载归档失败'}
          onRetry={() => {
            void reloadArticles()
          }}
        />
      )
    }

    if (articlesState.status === 'idle' || articlesState.status === 'loading') {
      return <Skeleton rows={4} />
    }

    if (groups.length === 0) {
      return (
        <Empty title="还没有可归档的文章" description="发布第一篇之后，这里会按年月自动整理。" />
      )
    }

    return (
      <div className={styles.timeline}>
        {visibleGroups.map((group) => (
          <section className={styles.yearGroup} key={group.year}>
            <h2 className={styles.yearTitle}>
              {group.year}
              <span className={styles.yearCount}>{group.count} 篇</span>
            </h2>

            {group.months.map((month) => (
              <div className={styles.monthGroup} key={`${group.year}-${month.key}`}>
                <h3 className={styles.monthTitle}>{month.label}</h3>
                <ul className={styles.list}>
                  {month.articles.map((article) => (
                    <li className={styles.item} key={article.id}>
                      <time className={styles.itemDate} dateTime={getArticleDate(article)}>
                        {formatDate(getArticleDate(article)).slice(5)}
                      </time>
                      <Link className={styles.itemLink} to={`/articles/${article.id}`}>
                        {article.title}
                      </Link>
                      <span className={styles.itemStat}>{article.viewCount} 次浏览</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>
    )
  }

  return (
    <section>
      <PageHeader
        title="归档"
        description={
          articlesState.status === 'success'
            ? `共 ${articles.length} 篇，按发布时间倒序整理。`
            : '按发布时间倒序整理的历史文章。'
        }
      />

      {groups.length > 0 ? (
        <div className={styles.filters} role="group" aria-label="按年份筛选">
          <button
            type="button"
            className={activeYear ? styles.chip : `${styles.chip} ${styles.chipActive}`}
            onClick={() => selectYear(null)}
          >
            全部
          </button>
          {groups.map((group) => (
            <button
              key={group.year}
              type="button"
              className={
                activeYear === group.year ? `${styles.chip} ${styles.chipActive}` : styles.chip
              }
              onClick={() => selectYear(group.year)}
            >
              {group.year}
            </button>
          ))}
        </div>
      ) : null}

      {renderContent()}
    </section>
  )
}
