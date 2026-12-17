import { createContext } from 'react'
import type { User } from '../types'

export interface AuthContextValue {
  /** 当前登录用户；未登录为 null */
  user: User | null
  /** 首次校验登录态是否完成 */
  initializing: boolean
  /** 是否具有作者权限（可进入后台） */
  isAuthor: boolean
  login: (username: string, password: string) => Promise<User>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
