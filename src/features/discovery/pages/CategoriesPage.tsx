import { Link, useSearchParams } from 'react-router-dom'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import ArticleList from '../components/ArticleList'
import PageHeader from '../components/PageHeader'
import { useDiscovery } from '../store/useDiscovery'
import { filterArticles, indexById } from '../utils/selectors'
import styles from './CategoriesPage.module.css'

export default function CategoriesPage() {
  const { categoriesState, tagsState, articlesState, reloadCategories, reloadArticles } =
    useDiscovery()
  const [searchParams, setSearchParams] = useSearchParams()

  const categories = categoriesState.data ?? []
  const activeSlug = searchParams.get('category')
  const activeCategory = activeSlug
    ? (categories.find((category) => category.slug === activeSlug) ?? null)
    : null
  const categoryMap = indexById(categories)
  const tagMap = indexById(tagsState.data ?? [])
  const articles = filterArticles(articlesState.data ?? [], { categoryId: activeCategory?.id })

  const handleBack = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('category')
    setSearchParams(next)
  }

  // 选中某个分类：展示该分类下的文章列表
  if (activeCategory) {
    return (
      <section>
        <PageHeader
          title={activeCategory.name}
          description={activeCategory.description ?? '该分类下的全部文章'}
        >
          <button type="button" className={styles.backButton} onClick={handleBack}>
            返回全部分类
          </button>
        </PageHeader>

        <p className={styles.summaryLine}>
          共 <strong>{activeCategory.articleCount}</strong> 篇文章
        </p>

        <ArticleList
          articles={articles}
          status={articlesState.status}
          error={articlesState.error}
          onRetry={() => {
            void reloadArticles()
          }}
          categoryMap={categoryMap}
          tagMap={tagMap}
          emptyTitle="该分类下还没有文章"
          emptyDescription="换个分类看看，或者到后台发布一篇属于它的文章。"
          emptyAction={
            <button type="button" className={styles.backButton} onClick={handleBack}>
              看看其他分类
            </button>
          }
        />
      </section>
    )
  }

  // 分类总览
  const renderContent = () => {
    if (categoriesState.status === 'error') {
      return (
        <ErrorState
          message={categoriesState.error ?? '加载分类失败'}
          onRetry={() => {
            void reloadCategories()
          }}
        />
      )
    }

    if (categoriesState.status === 'idle' || categoriesState.status === 'loading') {
      return <Skeleton rows={4} />
    }

    if (categories.length === 0) {
      return <Empty title="还没有分类" description="到后台的分类管理里新建第一个分类。" />
    }

    return (
      <ul className={styles.grid}>
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              className={styles.card}
              to={`/categories?category=${encodeURIComponent(category.slug)}`}
            >
              <span className={styles.cardTitle}>{category.name}</span>
              <span className={styles.cardDescription}>
                {category.description ?? '这个分类还没有写简介'}
              </span>
              <span className={styles.cardCount}>{category.articleCount} 篇文章</span>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section>
      <PageHeader title="分类" description="按主题浏览，点开一个分类查看它的全部文章。" />
      {renderContent()}
    </section>
  )
}
