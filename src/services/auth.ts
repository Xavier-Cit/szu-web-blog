import type { ApiResponse, User } from '../types'
import { ok, request } from './http'

export interface LoginPayload {
  username: string
  password: string
}

/** 登录：Mock 演示账号见 src/features/editor/README.md；成功后会写入本地会话凭证 */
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
