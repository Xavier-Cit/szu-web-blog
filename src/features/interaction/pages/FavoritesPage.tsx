import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Loading from '../../../components/Loading'
import { ApiError, getErrorMessage, listFavorites, setFavorite } from '../../../services'
import { useAuth } from '../../../store/useAuth'
import type { FavoriteArticle } from '../../../types'
import styles from './FavoritesPage.module.css'

type FavoritesState =
  | { status: 'loading' }
  | { status: 'success'; articles: FavoriteArticle[] }
  | { status: 'error'; error: unknown }

export default function FavoritesPage() {
  const { user, initializing } = useAuth()
  const { pathname, search, hash } = useLocation()
  const loginUrl = '/login?redirect=' + encodeURIComponent(pathname + search + hash)

  if (initializing) return <Loading block text="正在校验登录状态…" />
  if (!user) return <Navigate to={loginUrl} replace />

  return (
    <section aria-labelledby="favorites-title">
      <h1 id="favorites-title" className={styles.heading}>
        我的收藏
      </h1>
      <FavoritesList key={user.id} />
    </section>
  )
}

function FavoritesList() {
  const { logout } = useAuth()
  const [state, setState] = useState<FavoritesState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    void listFavorites().then(
      ({ data }) => {
        if (!ignore) setState({ status: 'success', articles: data })
      },
      (error: unknown) => {
        if (!ignore) setState({ status: 'error', error })
      },
    )
    return () => {
      ignore = true
    }
  }, [attempt])

  async function removeFavorite(articleId: string) {
    if (removingId !== null) return
    setRemovingId(articleId)
    setRemoveError(null)
    try {
      await setFavorite(articleId, false)
      setState((current) =>
        current.status === 'success'
          ? { ...current, articles: current.articles.filter(({ id }) => id !== articleId) }
          : current,
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setState({ status: 'error', error })
      } else {
        setRemoveError(getErrorMessage(error, '取消收藏失败，请稍后重试'))
      }
    } finally {
      setRemovingId(null)
    }
  }

  if (state.status === 'loading') return <Loading block text="正在加载收藏…" />
  if (state.status === 'error') {
    if (state.error instanceof ApiError && state.error.status === 401) {
      return (
        <ErrorState
          message="登录已失效，请重新登录。"
          retryText="重新登录"
          onRetry={() => void logout().catch(() => undefined)}
        />
      )
    }
    return (
      <ErrorState
        message={getErrorMessage(state.error, '收藏列表加载失败')}
        onRetry={() => {
          setState({ status: 'loading' })
          setAttempt((current) => current + 1)
        }}
      />
    )
  }
  if (state.articles.length === 0) {
    return <Empty title="暂无收藏" action={<Link to="/">浏览文章</Link>} />
  }

  return (
    <>
      {removeError && (
        <p className={styles.error} role="alert">
          {removeError}
        </p>
      )}
      <ul className={styles.list}>
        {state.articles.map(({ id, title }) => (
          <li className={styles.item} key={id}>
            <h2 className={styles.title}>
              <Link to={`/articles/${encodeURIComponent(id)}`}>{title}</Link>
            </h2>
            <button
              type="button"
              className={styles.remove}
              disabled={removingId !== null}
              onClick={() => void removeFavorite(id)}
            >
              {removingId === id ? '取消中…' : '取消收藏'}
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
