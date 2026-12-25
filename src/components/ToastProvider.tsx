import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastOptions, type ToastVariant } from './toastContext'
import styles from './ToastProvider.module.css'

interface ToastItem {
  id: string
  message: string
  variant: ToastVariant
}

/** 同屏最多保留的提示条数，超出时挤掉最早的一条 */
const MAX_VISIBLE = 3
const DEFAULT_DURATION = 3000

/**
 * 全局轻提示：操作成功 / 失败反馈。
 * 用法：先在 AppProviders 挂载本组件，页面内调用 `useToast().showToast('已保存', { variant: 'success' })`。
 */
export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef(new Map<string, number>())
  const seedRef = useRef(0)

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id)
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, options?: ToastOptions) => {
      seedRef.current += 1
      const id = `toast-${seedRef.current}`
      const variant = options?.variant ?? 'info'

      setToasts((prev) => [...prev.slice(-(MAX_VISIBLE - 1)), { id, message, variant }])

      const duration = options?.duration ?? DEFAULT_DURATION
      if (duration > 0) {
        const timer = window.setTimeout(() => dismiss(id), duration)
        timersRef.current.set(id, timer)
      }
    },
    [dismiss],
  )

  // 组件卸载时清掉所有待触发的定时器，避免内存泄漏
  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.viewport} aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toast} ${styles[toast.variant]}`} role="status">
            <span className={styles.message}>{toast.message}</span>
            <button
              type="button"
              className={styles.close}
              onClick={() => dismiss(toast.id)}
              aria-label="关闭提示"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
