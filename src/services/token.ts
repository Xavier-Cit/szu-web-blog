/**
 * 登录令牌的本地存取（请求层与 Mock 登录处理器共用）。
 * Mock 模式下，登录处理器会像「服务端 Set-Cookie」一样写入 token；
 * 请求层读取 token 后随请求携带，用于解析当前登录用户。
 */
const TOKEN_KEY = 'szu-web-blog:token:v1'

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // 隐私模式等场景写入失败时忽略：仅影响刷新后保持登录
  }
}

export function clearToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore
  }
}
