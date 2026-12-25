import { Link } from 'react-router-dom'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>页面不存在或已被移除</h1>
        <p className={styles.hint}>你访问的地址可能有误，或该内容已被删除。</p>
        <Link to="/" className={styles.homeLink}>
          返回首页
        </Link>
      </div>
    </div>
  )
}
