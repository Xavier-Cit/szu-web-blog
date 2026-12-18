import { useAuth } from '../store/useAuth'
import { Link, NavLink, Outlet } from 'react-router-dom'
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
  const { user, logout, initializing } = useAuth()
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
            <Link to="/admin/articles" className={styles.navLink}>
              写作后台
            </Link>
            {!initializing &&
              (user ? (
                <>
                  <span>{user.username}</span>
                  <button className={styles.logout} onClick={() => void logout()}>
                    退出登录
                  </button>
                </>
              ) : (
                <Link to="/login" className={styles.navLink}>
                  登录
                </Link>
              ))}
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
