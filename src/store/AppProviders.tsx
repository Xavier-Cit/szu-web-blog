import type { ReactNode } from 'react'
import ToastProvider from '../components/ToastProvider'
import DiscoveryProvider from '../features/discovery/store/DiscoveryProvider'
import { AuthProvider } from './authStore'
import { ReadingProvider } from './readingStore'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <ReadingProvider>
        <AuthProvider>
          <DiscoveryProvider>
            {/* TODO(D): 在此挂载 InteractionProvider（评论 / 点赞 / 收藏） */}
            {children}
          </DiscoveryProvider>
        </AuthProvider>
      </ReadingProvider>
    </ToastProvider>
  )
}
