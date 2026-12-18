import type { ApiResponse, User } from '../types'
import { ok, request } from './http'

export interface LoginPayload {
  username: string
  password: string
}

/** Mock 登录保存演示令牌；真实登录由同源 API 设置会话 Cookie。 */
export async function login(payload: LoginPayload): Promise<ApiResponse<User>> {
  const data = await request<User>('POST', '/auth/login', {
    body: payload,
    noAuth: true,
  })
  return ok(data)
}

/** 退出登录：清理服务端会话与本地凭证 */
export async function logout(): Promise<ApiResponse<null>> {
  await request<null>('POST', '/auth/logout')
  return ok(null)
}

/** 获取当前登录用户；未登录或会话失效时 data 为 null（不视为错误） */
export async function getCurrentUser(): Promise<ApiResponse<User | null>> {
  const data = await request<User | null>('GET', '/auth/me')
  return ok(data)
}
