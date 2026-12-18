import type { ApiResponse } from '../types'
import { getToken } from './token'

/** 请求异常：页面通过 error.message 展示提示，通过 code / status 区分业务错误 */
export class ApiError extends Error {
  constructor(
    public code: number,
    message: string,
    public status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '')
export const USE_MOCK: boolean = import.meta.env.VITE_USE_MOCK !== 'false'
const TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 10000

export type QueryValue = string | number | boolean | null | undefined

export interface RequestOptions {
  /** 查询参数：undefined / null / '' 会被自动忽略 */
  params?: Record<string, QueryValue>
  /** JSON 请求体 */
  body?: unknown
  /** Mock 登录接口使用，为 true 时不传入已有的 Mock 令牌 */
  noAuth?: boolean
}

function buildQuery(params?: Record<string, QueryValue>): string {
  if (!params) return ''
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.append(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

/**
 * 统一请求函数：成功时返回业务数据 data；失败时抛出 ApiError（message 可直接展示）。
 * VITE_USE_MOCK !== 'false' 时走内置 Mock，否则走真实后端（/api 代理或 VITE_API_BASE）。
 */
export async function request<T>(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, body, noAuth = false } = options
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = `${API_BASE}${normalizedPath}${buildQuery(params)}`

  let status: number
  let payload: ApiResponse<T>

  if (USE_MOCK) {
    const token = noAuth ? null : getToken()
    const { mockTransport } = await import('../mocks')
    const result = await mockTransport(method, url, body, token)
    status = result.status
    payload = result.body as ApiResponse<T>
  } else {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT)
    try {
      const headers: Record<string, string> = { Accept: 'application/json' }
      if (body !== undefined) headers['Content-Type'] = 'application/json'

      const response = await fetch(url, {
        method,
        headers,
        credentials: 'same-origin',
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      })
      status = response.status
      payload = (await response.json().catch(() => ({
        code: 50000,
        message: '响应解析失败',
        data: null as T,
      }))) as ApiResponse<T>
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError(50000, '请求超时，请稍后重试', 0)
      }
      throw new ApiError(50000, '网络异常，请检查网络连接', 0)
    } finally {
      window.clearTimeout(timer)
    }
  }

  if (status < 200 || status >= 300 || payload.code !== 0) {
    throw new ApiError(payload.code || 50000, payload.message || '请求失败', status)
  }

  return payload.data
}

/** 包装为契约约定的成功响应结构 */
export function ok<T>(data: T): ApiResponse<T> {
  return { code: 0, message: 'success', data }
}

/** 从任意异常中提取可直接展示的提示文案 */
export function getErrorMessage(error: unknown, fallback = '操作失败，请稍后重试'): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message || fallback
  return fallback
}
