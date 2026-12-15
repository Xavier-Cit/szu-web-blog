export interface Comment {
  id: string
  articleId: string
  parentId: string | null
  authorName: string
  content: string
  createdAt: string
  replies?: Comment[]
}
