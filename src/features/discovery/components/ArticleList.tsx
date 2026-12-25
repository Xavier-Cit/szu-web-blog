import type { ReactNode } from 'react'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import type { ArticleSummary, Category, RequestStatus, Tag } from '../../../types'
import ArticleCard from './ArticleCard'
import styles from './ArticleList.module.css'

interface ArticleListProps {
  articles: ArticleSummary[]
  status: RequestStatus
  error: string | null
  onRetry: () => void
  categoryMap: Map<string, Category>
  tagMap: Map<string, Tag>
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
}

/**
 * 文章列表 + 三态处理（加载 / 失败 / 空）。
 * 四个发现页面共用，避免每个页面各写一遍状态分支——契约要求空数据不能当错误处理。
 */
export default function ArticleList({
  articles,
  status,
  error,
  onRetry,
  categoryMap,
  tagMap,
  emptyTitle = '这里还没有文章',
  emptyDescription,
  emptyAction,
}: ArticleListProps) {
  if (status === 'error') {
    return <ErrorState message={error ?? '加载文章失败'} onRetry={onRetry} />
  }

  if (status === 'idle' || status === 'loading') {
    return <Skeleton rows={3} />
  }

  if (articles.length === 0) {
    return <Empty title={emptyTitle} description={emptyDescription} action={emptyAction} />
  }

  return (
    <div className={styles.list}>
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          category={categoryMap.get(article.categoryId)}
          tags={article.tagIds
            .map((tagId) => tagMap.get(tagId))
            .filter((tag): tag is Tag => tag !== undefined)}
        />
      ))}
    </div>
  )
}
