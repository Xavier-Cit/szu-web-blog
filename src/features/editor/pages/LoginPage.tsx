import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Loading from '../../../components/Loading'
import { useToast } from '../../../components/useToast'
import { getErrorMessage } from '../../../services'
import { useAuth } from '../../../store/useAuth'
import styles from './LoginPage.module.css'

const DEFAULT_REDIRECT = '/admin/articles'

/** 只允许站内回跳，避免开放重定向 */
function resolveRedirect(raw: string | null): string {
  if (!raw) return DEFAULT_REDIRECT
  if (!raw.startsWith('/') || raw.startsWith('//')) return DEFAULT_REDIRECT
  return raw
}

export default function LoginPage() {
  const { user, initializing, login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const redirect = resolveRedirect(searchParams.get('redirect'))
  const hasRedirect = Boolean(searchParams.get('redirect'))
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // 已登录作者访问登录页时直接回到目标页（包括刷新、后退）
  useEffect(() => {
    if (!initializing && user?.role === 'author') {
      navigate(redirect, { replace: true })
    }
  }, [initializing, user, navigate, redirect])

  const fillDemo = (account: 'author' | 'guest') => {
    setUsername(account)
    setPassword('123456')
    setError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedUsername = username.trim()
    if (!trimmedUsername) {
      setError('请输入用户名')
      return
    }
    if (!password) {
      setError('请输入密码')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const loggedIn = await login(trimmedUsername, password)
      if (loggedIn.role === 'author') {
        showToast(`欢迎回来，${loggedIn.displayName}`, { variant: 'success' })
        navigate(redirect, { replace: true })
      } else {
        showToast('已以访客身份登录，后台仅作者可用', { variant: 'info' })
        navigate('/', { replace: true })
      }
    } catch (err) {
      setError(getErrorMessage(err, '登录失败，请稍后重试'))
    } finally {
      setSubmitting(false)
    }
  }

  if (initializing) {
    return (
      <div className={styles.wrapper}>
        <Loading block text="正在校验登录状态…" />
      </div>
    )
  }

  return (
    <section className={styles.wrapper} aria-labelledby="login-title">
      <div className={styles.card}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>作者后台</p>
          <h1 id="login-title" className={styles.title}>
            登录
          </h1>
          <p className={styles.subtitle}>登录后可撰写、发布与管理博客文章。</p>
        </header>

        {user?.role === 'guest' ? (
          <p className={styles.notice} role="status">
            当前登录的是访客账号（{user.displayName}
            ），后台仅作者可用。请使用作者账号登录以切换身份。
          </p>
        ) : null}
        {hasRedirect && !user ? (
          <p className={styles.notice} role="status">
            该页面需要作者登录，登录后会自动回到刚才的页面。
          </p>
        ) : null}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="login-username">
              用户名
            </label>
            <input
              id="login-username"
              className={styles.input}
              type="text"
              name="username"
              autoComplete="username"
              placeholder="请输入用户名"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={submitting}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="login-password">
              密码
            </label>
            <input
              id="login-password"
              className={styles.input}
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="请输入密码"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={submitting}
            />
          </div>

          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}

          <button className={styles.submit} type="submit" disabled={submitting}>
            {submitting ? '登录中…' : '登录'}
          </button>
        </form>

        <div className={styles.demo}>
          <p className={styles.demoTitle}>演示账号（点击填入）</p>
          <div className={styles.demoButtons}>
            <button
              type="button"
              className={styles.demoButton}
              onClick={() => fillDemo('author')}
              disabled={submitting}
            >
              作者 author / 123456
            </button>
            <button
              type="button"
              className={styles.demoButton}
              onClick={() => fillDemo('guest')}
              disabled={submitting}
            >
              访客 guest / 123456
            </button>
          </div>
        </div>

        <p className={styles.back}>
          <Link to="/">← 返回前台首页</Link>
        </p>
      </div>
    </section>
  )
}
