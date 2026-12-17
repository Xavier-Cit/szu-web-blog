import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from '../services'
import type { User } from '../types'
import { AuthContext, type AuthContextValue } from './authContext'

/**
 * 登录态与角色：挂载在 AppProviders 中，页面与路由守卫统一通过 useAuth() 读取。
 * 不直接在页面里解析 token，便于后续切换真实后端。
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        const response = await getCurrentUser()
        if (!cancelled) setUser(response.data)
      } catch {
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setInitializing(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const response = await loginRequest({ username, password })
    setUser(response.data)
    return response.data
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      isAuthor: user?.role === 'author',
      login,
      logout,
    }),
    [user, initializing, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
