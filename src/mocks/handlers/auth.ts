import { clearToken, setToken } from '../../services/token'
import { getDb, persist } from '../db'
import {
  defineRoutes,
  ok,
  unauthorized,
  validation,
  type MockContext,
  type MockRoute,
} from '../http'
import { toPublicUser } from '../helpers'

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function issueToken(): string {
  return `tk_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
}

export const authRoutes: MockRoute[] = defineRoutes('/auth', [
  [
    'POST',
    '/login',
    (ctx: MockContext) => {
      const db = getDb()
      const username = str(ctx.body.username)
      const password = str(ctx.body.password)
      if (!username || !password) throw validation('请输入用户名和密码')

      const user = db.users.find((item) => item.username === username)
      if (!user || user.password !== password) throw unauthorized('用户名或密码错误')

      const token = issueToken()
      db.sessions[token] = user.id
      persist()
      // 模拟服务端下发会话凭证
      setToken(token)
      return ok(toPublicUser(user))
    },
  ],
  [
    'POST',
    '/logout',
    (ctx: MockContext) => {
      const db = getDb()
      if (ctx.token && db.sessions[ctx.token]) {
        delete db.sessions[ctx.token]
        persist()
      }
      clearToken()
      return ok(null)
    },
  ],
  ['GET', '/me', (ctx: MockContext) => ok(ctx.user ? toPublicUser(ctx.user) : null)],
])
