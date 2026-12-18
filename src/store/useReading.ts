import { useContext } from 'react'
import { ReadingContext, type ReadingContextValue } from './readingContext'

export function useReading(): ReadingContextValue {
  const context = useContext(ReadingContext)
  if (!context) {
    throw new Error(
      'useReading() 必须在 <ReadingProvider> 内使用：请检查 AppProviders 是否已用 ReadingProvider 包裹应用根节点。',
    )
  }
  return context
}
