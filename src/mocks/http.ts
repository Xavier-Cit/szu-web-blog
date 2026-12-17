import type { ApiResponse } from '../types'
import { getDb } from './db'
import type { DbUser } from './schema'

/** 业务错误码（与 docs/api-contract.md 约定一致） */
export const MockErrorCode = {
  BAD_REQUEST: 40000,
  UNAUTHORIZED: 40100,
  FORBIDDEN: 40300,
  NOT_FOUND: 40400,
  CONFLICT: 40900,
  VALIDATION: 42200,
  SERVER_ERROR: 50000,
} as const

/** Mock 层业务异常，由 mockTransport 统一转换为 HTTP 状态 + 响应体 */
export class MockError extends Error {
  constructor(
    public status: number,
    public code: number,
    message: string,
  ) {
    super(message)
    this.name = 'MockError'
  }
}

export const badRequest = (message = '请求参数错误') =>
  new MockError(400, MockErrorCode.BAD_REQUEST, message)
export const unauthorized = (message = '请先登录') =>
  new MockError(401, MockErrorCode.UNAUTHORIZED, message)
export const forbidden = (message = '没有权限执行该操作') =>
  new MockError(403, MockErrorCode.FORBIDDEN, message)
export const notFound = (message = '资源不存在') =>
  new MockError(404, MockErrorCode.NOT_FOUND, message)
export const conflict = (message = '资源冲突') =>
  new MockError(409, MockErrorCode.CONFLICT, message)
export const validation = (message = '参数校验失败') =>
  new MockError(422, MockErrorCode.VALIDATION, message)

export interface MockContext {
  method: string
  path: string
  params: Record<string, string>
  query: URLSearchParams
  body: Record<string, unknown>
  token: string | null
  /** 当前登录用户（未登录为 null） */
  user: DbUser | null
}

export type MockHandler = (ctx: MockContext) => unknown | Promise<unknown>

export interface MockRoute {
  method: string
  pattern: string
  regex: RegExp
  keys: string[]
  handler: MockHandler
}

function compilePattern(pattern: string): { regex: RegExp; keys: string[] } {
  const keys: string[] = []
  const source = pattern
    .split('/')
    .map((segment) => {
      if (segment.startsWith(':')) {
        keys.push(segment.slice(1))
        return '([^/]+)'
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    })
    .join('/')
  return { regex: new RegExp(`^${source}/?$`), keys }
}

/** 定义一组路由，prefix 如 '/articles' */
export function defineRoutes(
  prefix: string,
  routes: Array<[method: string, path: string, handler: MockHandler]>,
): MockRoute[] {
  return routes.map(([method, path, handler]) => {
    const pattern = `${prefix}${path === '/' ? '' : path}` || '/'
    const { regex, keys } = compilePattern(pattern)
    return { method: method.toUpperCase(), pattern, regex, keys, handler }
  })
}

/** 读取当前 token 对应的用户 */
export function resolveUser(token: string | null): DbUser | null {
  if (!token) return null
  const db = getDb()
  const userId = db.sessions[token]
  if (!userId) return null
  return db.users.find((user) => user.id === userId) ?? null
}

/** 要求已登录 */
export function requireAuth(ctx: MockContext): DbUser {
  if (!ctx.user) throw unauthorized()
  return ctx.user
}

/** 要求作者权限（后台写操作） */
export function requireAuthor(ctx: MockContext): DbUser {
  const user = requireAuth(ctx)
  if (user.role !== 'author') throw forbidden('需要作者权限')
  return user
}

/** 解析分页参数：page ≥ 1，pageSize 限制在 1~100 */
export function parsePaging(
  query: URLSearchParams,
  defaultSize = 10,
): { page: number; pageSize: number } {
  const page = Math.max(1, Number(query.get('page')) || 1)
  const rawSize = Number(query.get('pageSize')) || defaultSize
  const pageSize = Math.min(100, Math.max(1, rawSize))
  return { page, pageSize }
}

/** 生成成功响应 */
export function ok<T>(data: T): ApiResponse<T> {
  return { code: 0, message: 'success', data }
}
