import type { ReactNode } from 'react'
import { ReadingProvider } from './readingStore'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ReadingProvider>
      {/* TODO(B): 在此挂载 AuthProvider（登录态与权限） */}
      {/* TODO(C): 在此挂载 DiscoveryProvider（分类 / 标签 / 搜索 / 归档） */}
      {/* TODO(D): 在此挂载 InteractionProvider（评论 / 点赞 / 收藏） */}
      {children}
    </ReadingProvider>
  )
}
