export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  articleCount: number
  createdAt: string
}

export interface Tag {
  id: string
  name: string
  slug: string
  articleCount: number
  createdAt: string
}
