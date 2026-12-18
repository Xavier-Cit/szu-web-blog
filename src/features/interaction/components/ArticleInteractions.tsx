import type { Article } from '../../../types'
import ArticleComments from './ArticleComments'
import ArticleFavorite from './ArticleFavorite'
import ArticleLike from './ArticleLike'
import styles from './ArticleFavorite.module.css'

export default function ArticleInteractions({
  article,
  onCommentCountChange,
}: {
  article: Article
  onCommentCountChange: (count: number) => void
}) {
  return (
    <>
      <section className={styles.section} aria-label="文章互动">
        <h2>文章互动</h2>
        <div className={styles.controls}>
          <ArticleLike articleId={article.id} />
          <ArticleFavorite article={article} />
        </div>
      </section>
      <ArticleComments articleId={article.id} onCountChange={onCommentCountChange} />
    </>
  )
}
