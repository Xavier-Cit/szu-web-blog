import styles from './Loading.module.css'

interface LoadingProps {
  /** 提示文案，默认「加载中…」 */
  text?: string
  size?: 'sm' | 'md' | 'lg'
  /** 撑满父容器并垂直居中，用于整页 / 整块加载 */
  block?: boolean
}

/**
 * 加载态：请求进行中时展示，配合 `aria-live` 让读屏用户也能感知状态变化。
 * 服务端返回前的骨架占位请用 `Skeleton`，需要转圈提示时用本组件。
 */
export default function Loading({ text = '加载中…', size = 'md', block = false }: LoadingProps) {
  return (
    <div
      className={block ? `${styles.wrapper} ${styles.block}` : styles.wrapper}
      role="status"
      aria-live="polite"
    >
      <span className={`${styles.spinner} ${styles[size]}`} aria-hidden="true" />
      <span className={styles.text}>{text}</span>
    </div>
  )
}
