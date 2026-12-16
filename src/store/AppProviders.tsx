import type { ReactNode } from 'react'
import ToastProvider from '../components/ToastProvider'
import DiscoveryProvider from '../features/discovery/store/DiscoveryProvider'
import { ReadingProvider } from './readingStore'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <ReadingProvider>
        {/* TODO(B): 在此挂载 AuthProvider（登录态与权限） */}
        <DiscoveryProvider>
          {/* TODO(D): 在此挂载 InteractionProvider（评论 / 点赞 / 收藏） */}
          {children}
        </DiscoveryProvider>
      </ReadingProvider>
    </ToastProvider>
  )
}