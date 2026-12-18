import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useToast } from '../components/useToast'
import { getErrorMessage } from '../services'
import { useAuth } from '../store/useAuth'
import styles from './PublicLayout.module.css'

const navLinks = [
  { to: '/', label: '首页', end: true },
  { to: '/categories', label: '分类', end: false },
  { to: '/tags', label: '标签', end: false },
  { to: '/archives', label: '归档', end: false },
  { to: '/search', label: '搜索', end: false },
  { to: '/about', label: '关于', end: false },
]

export default function PublicLayout() {
  const { user, initializing, isAuthor, logout } = useAuth()
  const { showToast } = useToast()
  const [signingOut, setSigningOut] = useState(false)

  async function handleLogout() {
    setSigningOut(true)
    try {
      await logout()
      showToast('已退出登录', { variant: 'success' })
    } catch (error) {
      showToast(getErrorMessage(error, '退出登录失败'), { variant: 'error' })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            我的博客
          </Link>
          <nav className={styles.nav} aria-label="主导航">
            {navLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => (isActive ? styles.active : styles.navLink)}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <nav className={styles.nav} aria-label="快捷入口">
            {user && (
              <NavLink
                to="/favorites"
                className={({ isActive }) => (isActive ? styles.active : styles.navLink)}
              >
                我的收藏
              </NavLink>
            )}
            {isAuthor && (
              <Link to="/admin/articles" className={styles.navLink}>
                写作后台
              </Link>
            )}
            {user ? (
              <div className={styles.account}>
                <span className={styles.username}>{user.username}</span>
                <span className={styles.accountDivider} aria-hidden="true" />
                <button
                  type="button"
                  className={styles.logout}
                  disabled={signingOut}
                  onClick={handleLogout}
                >
                  {signingOut ? '正在退出…' : '退出登录'}
                </button>
              </div>
            ) : (
              !initializing && (
                <Link to="/login" className={styles.navLink}>
                  登录
                </Link>
              )
            )}
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.container}>
          <Outlet />
        </div>
      </main>

      <footer className={styles.footer}>
        <p>© 深圳大学《Web 编程》期末大作业 · 个人博客</p>
      </footer>
    </div>
  )
}
