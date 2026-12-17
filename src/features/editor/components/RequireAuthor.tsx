import type { ReactNode } from 'react'
import Loading from '../../../components/Loading'
import { useAuth } from '../../../store/useAuth'
import { Navigate, useLocation } from 'react-router-dom'

/**
 * 后台路由守卫：仅作者可进入 /admin/*。
 * - 首次校验登录态时展示加载中；
 * - 未登录或访客账号统一跳转 /login，并带上 redirect 便于登录后回跳。
 */
export default function RequireAuthor({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return <Loading block text="正在校验登录状态…" />
  }

  if (!user || user.role !== 'author') {
    const redirect = `${location.pathname}${location.search}`
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />
  }

  return <>{children}</>
}
