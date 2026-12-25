import { Link, NavLink, Outlet } from 'react-router-dom'
import styles from './AdminLayout.module.css'

const sideLinks = [
  { to: '/admin/articles', label: '文章管理' },
  { to: '/admin/editor', label: '写新文章' },
  { to: '/admin/taxonomy', label: '分类与标签' },
  { to: '/login', label: '登录页' },
]

export default function AdminLayout() {
  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.brand}>
            <span className={styles.dot} aria-hidden="true" />
            创作后台
          </div>
          <Link to="/" className={styles.backLink}>
            返回前台
          </Link>
        </div>
      </header>

      <div className={styles.body}>
        <aside className={styles.sidebar}>
          <nav className={styles.nav} aria-label="后台导航">
            {sideLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => (isActive ? styles.active : styles.navLink)}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className={styles.main}>
          <div className={styles.content}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
