import { createContext } from 'react'

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastOptions {
  variant?: ToastVariant
  /** 自动关闭时间（毫秒），默认 3000；传 0 表示不自动关闭 */
  duration?: number
}

export interface ToastContextValue {
  showToast: (message: string, options?: ToastOptions) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
