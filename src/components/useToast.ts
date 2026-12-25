import { useContext } from 'react'
import { ToastContext } from './toastContext'

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error(
      'useToast() 必须在 <ToastProvider> 内使用：请检查 AppProviders 是否已用 ToastProvider 包裹应用根节点。',
    )
  }
  return context
}
