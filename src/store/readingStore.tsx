import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { ArticleSummary, AsyncState } from '../types'

interface ReadingContextValue {
  articleListState: AsyncState<ArticleSummary[]>
  activeArticleId: string | null
  setActiveArticleId: (id: string | null) => void
  resetReadingState: () => void
}

const initialArticleListState: AsyncState<ArticleSummary[]> = {
  data: [],
  status: 'idle',
  error: null,
}

const ReadingContext = createContext<ReadingContextValue | null>(null)

export function ReadingProvider({ children }: { children: ReactNode }) {
  const [articleListState, setArticleListState] = useState<AsyncState<ArticleSummary[]>>(
    initialArticleListState,
  )
  const [activeArticleId, setActiveArticleIdState] = useState<string | null>(null)

  const setActiveArticleId = useCallback((id: string | null) => {
    setActiveArticleIdState(id)
  }, [])

  const resetReadingState = useCallback(() => {
    setArticleListState(initialArticleListState)
    setActiveArticleIdState(null)
  }, [])

  const value = useMemo<ReadingContextValue>(
    () => ({ articleListState, activeArticleId, setActiveArticleId, resetReadingState }),
    [articleListState, activeArticleId, setActiveArticleId, resetReadingState],
  )

  return <ReadingContext.Provider value={value}>{children}</ReadingContext.Provider>
}

export function useReading(): ReadingContextValue {
  const context = useContext(ReadingContext)
  if (!context) {
    throw new Error(
      'useReading() 必须在 <ReadingProvider> 内使用：请检查 AppProviders 是否已用 ReadingProvider 包裹应用根节点。',
    )
  }
  return context
}
