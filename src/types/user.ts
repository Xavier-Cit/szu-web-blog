export type UserRole = 'author' | 'guest'

export interface User {
  id: string
  username: string
  displayName: string
  role: UserRole
  avatarUrl?: string
  bio?: string
}
