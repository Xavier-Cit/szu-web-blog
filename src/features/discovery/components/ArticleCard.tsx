import { Link } from 'react-router-dom'
import type { ArticleSummary, Category, Tag } from '../../../types'
import { formatDate, getArticleDate } from '../utils/selectors'
import styles from './ArticleCard.module.css'

interface ArticleCardProps {
  article: ArticleSummary
  category?: Category
  tags?: Tag[]
}

/** 发现模块复用的文章卡片：分类页、标签页、归档页、搜索页共用 */
export default function ArticleCard({ article, category, tags = [] }: ArticleCardProps) {
  const date = getArticleDate(article)

  return (
    <article className={styles.card}>
      <h3 className={styles.title}>
        <Link to={`/articles/${article.id}`} className={styles.titleLink}>
          {article.title}
        </Link>
      </h3>
      <p className={styles.summary}>{article.summary}</p>

      <div className={styles.meta}>
        <time className={styles.date} dateTime={date}>
          {formatDate(date)}
        </time>

        {category ? (
          <Link className={styles.category} to={`/categories?category=${category.slug}`}>
            {category.name}
          </Link>
        ) : null}

        {tags.map((tag) => (
          <Link className={styles.tag} key={tag.id} to={`/tags?tag=${tag.slug}`}>
            #{tag.name}
          </Link>
        ))}

        <span className={styles.stat}>{article.viewCount} 次浏览</span>
        <span className={styles.stat}>{article.commentCount} 条评论</span>
      </div>
    </article>
  )
}
