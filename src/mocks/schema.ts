import type { Article, Category, Comment, Tag } from '../types'

/** Mock 数据库中的用户记录：比对外暴露的 User 多一个演示用密码字段 */
export interface DbUser {
  id: string
  username: string
  password: string
  displayName: string
  role: 'author' | 'guest'
  avatarUrl?: string
  bio?: string
}

/**
 * localStorage 中持久化的完整数据结构（键：szu-web-blog:mock-db:v1）。
 * 与 src/types 的实体保持一致，便于整体切换为真实后端。
 */
export interface DbShape {
  version: 1
  users: DbUser[]
  categories: Category[]
  tags: Tag[]
  articles: Article[]
  /** 扁平评论列表：parentId 为 null 表示顶层评论，返回时再组装成树 */
  comments: Comment[]
  /** token → userId 的会话表 */
  sessions: Record<string, string>
  /** 当前浏览器点赞过的文章 id */
  likedArticleIds: string[]
  /** 当前浏览器中按账号保存的收藏 */
  favorites: { userId: string; articleId: string }[]
}
