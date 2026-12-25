import styles from './ErrorState.module.css'

interface ErrorStateProps {
  /** 错误信息，直接来自请求层抛出的 message */
  message?: string
  onRetry?: () => void
  /** 重试按钮文案，重试仍在进行中时可改为「重试中…」 */
  retryText?: string
  /** 重试请求进行中时禁用按钮，避免重复提交 */
  retrying?: boolean
}

/**
 * 错误状态：仅当 AsyncState.status === 'error' 时使用。
 * 契约禁止用 data === null 推断失败（docs/api-contract.md 第 6 节）。
 */
export default function ErrorState({
  message = '数据加载失败',
  onRetry,
  retryText = '重试',
  retrying = false,
}: ErrorStateProps) {
  return (
    <div className={styles.wrapper} role="alert">
      <p className={styles.title}>出错了</p>
      <p className={styles.message}>{message}</p>
      {onRetry ? (
        <button type="button" className={styles.retry} onClick={onRetry} disabled={retrying}>
          {retrying ? '重试中…' : retryText}
        </button>
      ) : null}
    </div>
  )
}
