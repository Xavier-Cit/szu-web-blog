import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import ErrorState from '../../../components/ErrorState'
import Loading from '../../../components/Loading'
import { ApiError, getErrorMessage, getFavoriteState, setFavorite } from '../../../services'
import { useAuth } from '../../../store/useAuth'
import type { Article, FavoriteState } from '../../../types'
import styles from './ArticleFavorite.module.css'

export default function ArticleFavorite({ article }: { article: Article }) {
  const { user, initializing } = useAuth()
  const location = useLocation()
  const redirect = encodeURIComponent(location.pathname + location.search + location.hash)
  const loginUrl = '/login?redirect=' + redirect

  if (initializing) return <Loading text="正在校验登录状态…" size="sm" />
  if (!user) {
    return (
      <div className={styles.controls}>
        <Link className={styles.action} to={loginUrl}>
          登录后收藏
        </Link>
        <span>{article.favoriteCount} 次收藏</span>
      </div>
    )
  }

  return <AccountFavorite key={user.id} articleId={article.id} loginUrl={loginUrl} />
}

function AccountFavorite({ articleId, loginUrl }: { articleId: string; loginUrl: string }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [favorite, setFavoriteState] = useState<FavoriteState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [needsLogin, setNeedsLogin] = useState(false)
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const savingRef = useRef(false)

  useEffect(() => {
    let ignored = false
    void getFavoriteState(articleId).then(
      ({ data }) => {
        if (!ignored) setFavoriteState(data)
      },
      (cause: unknown) => {
        if (ignored) return
        setNeedsLogin(cause instanceof ApiError && cause.status === 401)
        setError(getErrorMessage(cause, '收藏状态加载失败'))
      },
    )
    return () => {
      ignored = true
    }
  }, [articleId, attempt])

  async function updateFavorite() {
    if (!favorite || savingRef.current) return
    savingRef.current = true
    setSaving(true)
    setError(null)
    try {
      const { data } = await setFavorite(articleId, !favorite.favorited)
      setFavoriteState(data)
    } catch (cause) {
      setNeedsLogin(cause instanceof ApiError && cause.status === 401)
      setError(getErrorMessage(cause, '收藏更新失败'))
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  if (needsLogin) {
    return (
      <div className={styles.controls}>
        <span role="alert">{error}</span>
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            void logout()
              .catch(() => undefined)
              .finally(() => navigate(loginUrl, { replace: true }))
          }}
        >
          重新登录
        </button>
      </div>
    )
  }
  if (!favorite) {
    return error ? (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null)
          setAttempt((current) => current + 1)
        }}
      />
    ) : (
      <Loading text="正在读取收藏状态…" size="sm" />
    )
  }

  return (
    <>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.action}
          aria-label="收藏文章"
          aria-pressed={favorite.favorited}
          disabled={saving}
          onClick={() => void updateFavorite()}
        >
          {saving ? '保存中…' : favorite.favorited ? '已收藏' : '收藏'}
        </button>
        <span aria-live="polite">{favorite.favoriteCount} 次收藏</span>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </>
  )
}
