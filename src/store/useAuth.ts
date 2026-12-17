import { useContext } from 'react'
import { AuthContext, type AuthContextValue } from './authContext'

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error(
      'useAuth() 必须在 <AuthProvider> 内使用：请检查 AppProviders 是否已用 AuthProvider 包裹应用根节点。',
    )
  }
  return context
}
