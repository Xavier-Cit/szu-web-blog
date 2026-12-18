import { useEffect } from 'react'
import { getArticleList } from '../../../services'
import type { ArticleSummary } from '../../../types'
import ArticleList from '../../discovery/components/ArticleList'
import { useAsyncResource } from '../../discovery/store/useAsyncResource'
import styles from './AboutPage.module.css'

// 使用博客现有种子中的公开作者资料，访问者身份不会改变此页面的博主资料。
const AUTHOR = {
  id: import.meta.env.VITE_BLOG_AUTHOR_ID?.trim() || 'user-author',
  displayName: '博主',
  bio: '记录前端学习与项目实践的博客作者。',
}

async function loadPublishedArticles(): Promise<ArticleSummary[]> {
  const articles: ArticleSummary[] = []
  const pageSize = 100
  for (let page = 1; ; page += 1) {
    const { data } = await getArticleList({ status: 'published', page, pageSize })
    articles.push(
      ...data.items.filter(
        (article) => article.authorId === AUTHOR.id && article.status === 'published',
      ),
    )
    if (data.items.length === 0 || page * data.pageSize >= data.total) return articles
  }
}

export default function AboutPage() {
  const { state, reload } = useAsyncResource(loadPublishedArticles, [])

  useEffect(() => {
    void reload()
  }, [reload])

  return (
    <>
      <header className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          {AUTHOR.displayName.slice(0, 1)}
        </span>
        <div>
          <h1>{AUTHOR.displayName}</h1>
          <p>{AUTHOR.bio}</p>
        </div>
      </header>
      <section aria-labelledby="author-articles">
        <h2 id="author-articles" className={styles.title}>
          已发布文章
        </h2>
        <ArticleList
          articles={state.data ?? []}
          status={state.status}
          error={state.error}
          onRetry={() => void reload()}
          categoryMap={new Map()}
          tagMap={new Map()}
          emptyTitle="博主还没有发布文章"
        />
      </section>
    </>
  )
}
