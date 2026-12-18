import type { DbShape } from './schema'
import { createSeed } from './seed'

const DB_KEY = 'szu-web-blog:mock-db:v1'

let cache: DbShape | null = null

type StoredDb = Omit<DbShape, 'favorites'> &
  Partial<Pick<DbShape, 'favorites'>> & {
    favoriteArticleIds?: unknown
  }

function isStoredDb(value: unknown): value is StoredDb {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<StoredDb>
  return (
    candidate.version === 1 &&
    Array.isArray(candidate.users) &&
    Array.isArray(candidate.categories) &&
    Array.isArray(candidate.tags) &&
    Array.isArray(candidate.articles) &&
    Array.isArray(candidate.comments) &&
    typeof candidate.sessions === 'object' &&
    candidate.sessions !== null &&
    Array.isArray(candidate.likedArticleIds) &&
    (Array.isArray(candidate.favorites) ||
      (candidate.favorites === undefined && Array.isArray(candidate.favoriteArticleIds)))
  )
}

function readStored(): DbShape | null {
  try {
    const raw = window.localStorage.getItem(DB_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isStoredDb(parsed)) return null

    const { favoriteArticleIds: _legacyFavorites, favorites, ...db } = parsed
    if (favorites) return { ...db, favorites }

    // 旧收藏属于浏览器，无法分配给某个账号。保留文章、会话与其他互动数据。
    return {
      ...db,
      articles: db.articles.map((article) => ({ ...article, favoriteCount: 0 })),
      favorites: [],
    }
  } catch (error) {
    console.warn('[mock] 读取本地数据失败，将重新生成种子数据', error)
    return null
  }
}

/** 读取 Mock 数据库；首次访问或本地数据损坏时写入种子数据 */
export function getDb(): DbShape {
  if (cache) return cache
  const stored = readStored()
  if (stored) {
    cache = stored
  } else {
    cache = createSeed()
    persist()
  }
  return cache
}

/** 将当前数据库写回 localStorage（写入失败时仅保留内存态，页面仍可演示） */
export function persist(): void {
  if (!cache) return
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(cache))
  } catch (error) {
    console.warn('[mock] 保存本地数据失败，当前仅保留在内存中', error)
  }
}

/** 重置为种子数据（控制台可执行 __resetMockDb()） */
export function resetDb(): DbShape {
  cache = createSeed()
  persist()
  return cache
}

declare global {
  interface Window {
    __resetMockDb?: () => DbShape
  }
}

if (typeof window !== 'undefined') {
  window.__resetMockDb = resetDb
}
