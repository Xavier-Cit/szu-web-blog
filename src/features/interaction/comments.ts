import type { Comment } from '../../types'

export const AUTHOR_NAME_LIMIT = 30
export const COMMENT_LIMIT = 500

export function validateComment(authorName: string, content: string): string | null {
  const nameLength = authorName.trim().length
  const contentLength = content.trim().length
  if (nameLength === 0) return '请填写昵称'
  if (nameLength > AUTHOR_NAME_LIMIT) return '昵称不能超过 30 个字符'
  if (contentLength === 0) return '评论内容不能为空'
  if (contentLength > COMMENT_LIMIT) return '评论不能超过 500 个字符'
  return null
}

export function countComments(comments: Comment[]): number {
  return comments.reduce((total, comment) => total + 1 + countComments(comment.replies ?? []), 0)
}
