import { useCallback, useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { getArticleList } from '../../../services'
import Skeleton from '../../../components/Skeleton'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import { useAsyncResource } from '../../discovery/store/useAsyncResource'
import styles from './Reading.module.css'

const pageSize = 6
export default function HomePage() {
  const [params] = useSearchParams()
  const page = Number(params.get('page') ?? 1)
  if (!Number.isSafeInteger(page) || page < 1) return <Navigate replace to="/" />
  return <Published key={page} page={page} />
}

function Published({ page }: { page: number }) {
  const load = useCallback(async () => (await getArticleList({ page, pageSize })).data, [page])
  const { state, reload } = useAsyncResource(load, null)
  useEffect(() => {
    window.scrollTo(0, 0)
    void reload()
  }, [reload])
  const pages = Math.max(1, Math.ceil((state.data?.total ?? 0) / pageSize))
  if (state.status === 'success' && page > pages) return <Navigate replace to={`/?page=${pages}`} />
  return (
    <>
      <header className={styles.profile}>
        <span aria-hidden="true">博</span>
        <div>
          <h1>博主</h1>
          <p>记录前端学习与项目实践的博客作者。</p>
        </div>
      </header>
      <h2 className={styles.heading}>已发布文章</h2>
      {state.status === 'error' ? (
        <ErrorState message={state.error ?? undefined} onRetry={reload} />
      ) : !state.data ? (
        <Skeleton rows={3} />
      ) : !state.data.items.length ? (
        <Empty title="暂无已发布文章" />
      ) : (
        state.data.items.map((a) => {
          const date = a.publishedAt ?? a.createdAt
          return (
            <article key={a.id} className={styles.card}>
              <h3>
                <Link to={`/articles/${encodeURIComponent(a.id)}`} state={{ page }}>
                  {a.title}
                </Link>
              </h3>
              <p>{a.summary}</p>
              <div className={styles.meta}>
                <time dateTime={date}>{date.slice(0, 10)}</time>
                <span>
                  {a.viewCount} 次浏览 {a.commentCount} 条评论
                </span>
              </div>
            </article>
          )
        })
      )}
      {pages > 1 && (
        <nav aria-label="文章分页" className={styles.pager}>
          {page > 1 && <Link to={`/?page=${page - 1}`}>上一页</Link>}
          <span>
            第 {page} / {pages} 页
          </span>
          {page < pages && <Link to={`/?page=${page + 1}`}>下一页</Link>}
        </nav>
      )}
    </>
  )
}
