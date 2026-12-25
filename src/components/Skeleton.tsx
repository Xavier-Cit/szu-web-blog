import styles from './Skeleton.module.css'

interface SkeletonProps {
  /** 占位卡片数量 */
  rows?: number
  className?: string
}

/**
 * 骨架屏：列表首屏加载时占位，避免页面高度跳动。
 * 纯装饰元素，对读屏隐藏，状态播报交给 `Loading` 或页面标题。
 */
export default function Skeleton({ rows = 3, className }: SkeletonProps) {
  return (
    <div className={className ? `${styles.list} ${className}` : styles.list} aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div className={styles.card} key={index}>
          <span className={styles.title} />
          <span className={styles.line} />
          <span className={styles.lineShort} />
        </div>
      ))}
    </div>
  )
}
