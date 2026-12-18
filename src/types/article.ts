export type ArticleStatus = 'draft' | 'published'

export interface Article {
  id: string
  title: string
  summary: string
  content: string // Markdown 原文
  coverUrl?: string
  status: ArticleStatus
  authorId: string
  categoryId: string
  tagIds: string[]
  viewCount: number
  likeCount: number
  favoriteCount: number
  commentCount: number
  createdAt: string // ISO 8601
  updatedAt: string
  publishedAt?: string
}

export type ArticleSummary = Omit<Article, 'content'>

export type FavoriteArticle = Pick<Article, 'id' | 'title'>

export interface FavoriteState {
  favorited: boolean
  favoriteCount: number
}

export interface LikeState {
  liked: boolean
  likeCount: number
}
