import { useCallback, useEffect, useState, lazy, Suspense } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ApiError, getArticleById } from '../../../services'
import { useReading } from '../../../store/useReading'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import { useAsyncResource } from '../../discovery/store/useAsyncResource'
import ArticleInteractions from '../../interaction/components/ArticleInteractions'
import styles from './Reading.module.css'

const ArticleBody = lazy(() => import('./ArticleBody'))
export default function ArticleDetailPage() {
  const { id = '' } = useParams()
  const { state } = useLocation()
  const page = state?.page
  return (
    <>
      <Link to={Number.isSafeInteger(page) && page > 1 ? `/?page=${page}` : '/'}>← 返回首页</Link>
      <Detail key={id} id={id} />
    </>
  )
}

function Detail({ id }: { id: string }) {
  const { setActiveArticleId } = useReading()
  const [commentCount, setCommentCount] = useState<number | null>(null)
  const load = useCallback(async () => {
    try {
      const { data } = await getArticleById(id)
      return data.status === 'published' ? data : null
    } catch (error) {
      if (error instanceof ApiError && [401, 403, 404].includes(error.status)) return null
      throw error
    }
  }, [id])
  const { state, reload } = useAsyncResource(load, null)
  useEffect(() => {
    window.scrollTo(0, 0)
    void reload()
  }, [reload])
  const article = state.data
  useEffect(() => {
    setActiveArticleId(article?.id ?? null)
    return () => setActiveArticleId(null)
  }, [article, setActiveArticleId])
  if (state.status === 'error')
    return <ErrorState message={state.error ?? undefined} onRetry={reload} />
  if (state.status !== 'success') return <Skeleton rows={5} />
  if (!article) return <Empty title="文章不存在或已下架" />
  const date = article.publishedAt ?? article.createdAt
  return (
    <article className={styles.detail}>
      <h1>{article.title}</h1>
      <div className={styles.meta}>
        <time dateTime={date}>{date.slice(0, 10)}</time>
        <span>
          {article.viewCount} 次浏览 {commentCount ?? article.commentCount} 条评论
        </span>
      </div>
      <Suspense fallback={<Skeleton rows={5} />}>
        <ArticleBody content={article.content} />
      </Suspense>
      <ArticleInteractions article={article} onCommentCountChange={setCommentCount} />
    </article>
  )
}
