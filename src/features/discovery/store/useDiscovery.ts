import { useContext } from 'react'
import { DiscoveryContext, type DiscoveryContextValue } from './discoveryContext'

export function useDiscovery(): DiscoveryContextValue {
  const context = useContext(DiscoveryContext)
  if (!context) {
    throw new Error(
      'useDiscovery() 必须在 <DiscoveryProvider> 内使用：请检查 AppProviders 是否已用 DiscoveryProvider 包裹应用根节点。',
    )
  }
  return context
}
