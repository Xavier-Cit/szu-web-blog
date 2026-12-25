import type { ReactNode } from 'react'
import styles from './Empty.module.css'

interface EmptyProps {
  title?: string
  /** 补充说明，告诉用户可以做什么 */
  description?: string
  /** 行动入口，例如「清空筛选」「去写第一篇」 */
  action?: ReactNode
  /** 收起为紧凑样式，用于卡片内的小区域 */
  compact?: boolean
}

/**
 * 空状态：请求成功但没有数据时使用。
 * 契约约定（docs/api-contract.md 第 6 节）要求空数据必须走空状态，不能误判为错误。
 */
export default function Empty({
  title = '暂无内容',
  description,
  action,
  compact = false,
}: EmptyProps) {
  return (
    <div className={compact ? `${styles.wrapper} ${styles.compact}` : styles.wrapper}>
      <svg className={styles.icon} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect x="10" y="16" width="44" height="34" rx="5" fill="var(--color-surface-alt)" />
        <rect x="18" y="26" width="24" height="3.5" rx="1.75" fill="var(--color-border-strong)" />
        <rect x="18" y="35" width="16" height="3.5" rx="1.75" fill="var(--color-border-strong)" />
        <circle
          cx="44"
          cy="42"
          r="7"
          fill="var(--color-surface)"
          stroke="var(--color-border-strong)"
          strokeWidth="2"
        />
      </svg>
      <p className={styles.title}>{title}</p>
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  )
}
