import type { User } from '../types'
import type { DbUser } from './schema'

/** 去掉密码字段，得到可返回给前端的公开用户信息 */
export function toPublicUser(user: DbUser): User {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
  }
}
