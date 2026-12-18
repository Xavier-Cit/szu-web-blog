import type { ApiResponse } from '../types'
import { MockError, resolveUser, type MockContext, type MockRoute } from './http'
import { authRoutes } from './handlers/auth'
import { articleRoutes } from './handlers/articles'
import { taxonomyRoutes } from './handlers/taxonomy'
import { commentRoutes } from './handlers/comments'
import { favoriteRoutes } from './handlers/favorites'

const routes: MockRoute[] = [
  ...authRoutes,
  ...articleRoutes,
  ...taxonomyRoutes,
  ...commentRoutes,
  ...favoriteRoutes,
]

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '')
const FIXED_DELAY: string | undefined = import.meta.env.VITE_MOCK_DELAY

/** 模拟网络延迟，让加载态在演示时可见；测试或需要即时响应时可设 VITE_MOCK_DELAY=0 */
function delay(): Promise<void> {
  const ms =
    FIXED_DELAY !== undefined && FIXED_DELAY !== ''
      ? Number(FIXED_DELAY)
      : 160 + Math.floor(Math.random() * 140)
  if (!Number.isFinite(ms) || ms <= 0) return Promise.resolve()
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export interface MockTransportResult {
  status: number
  body: ApiResponse<unknown>
}

/**
 * Mock 传输层：与真实 fetch 保持相同的入参 / 出参形态。
 * 业务代码不直接调用本函数，统一通过 src/services/http.ts 的 request() 访问。
 */
export async function mockTransport(
  method: string,
  url: string,
  body: unknown,
  token: string | null,
): Promise<MockTransportResult> {
  await delay()

  const parsed = new URL(url, window.location.origin)
  let path = parsed.pathname
  if (API_BASE && path.startsWith(API_BASE)) {
    path = path.slice(API_BASE.length) || '/'
  }
  path = path.replace(/\/+$/, '') || '/'

  const upperMethod = method.toUpperCase()
  for (const route of routes) {
    if (route.method !== upperMethod) continue
    const match = route.regex.exec(path)
    if (!match) continue

    const params: Record<string, string> = {}
    route.keys.forEach((key, index) => {
      params[key] = decodeURIComponent(match[index + 1])
    })

    const ctx: MockContext = {
      method: upperMethod,
      path,
      params,
      query: parsed.searchParams,
      body: body && typeof body === 'object' ? (body as Record<string, unknown>) : {},
      token,
      user: resolveUser(token),
    }

    try {
      const data = await route.handler(ctx)
      return { status: 200, body: data as ApiResponse<unknown> }
    } catch (error) {
      if (error instanceof MockError) {
        return {
          status: error.status,
          body: { code: error.code, message: error.message, data: null },
        }
      }
      console.error('[mock] 未捕获异常：', error)
      return {
        status: 500,
        body: { code: 50000, message: '服务器开小差了，请稍后重试', data: null },
      }
    }
  }

  return {
    status: 404,
    body: { code: 40400, message: `Mock 接口不存在：${upperMethod} ${path}`, data: null },
  }
}
