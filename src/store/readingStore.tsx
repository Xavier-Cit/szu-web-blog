import { useCallback, useMemo, useState, type ReactNode } from 'react'
import type { ArticleSummary, AsyncState } from '../types'
import { ReadingContext, type ReadingContextValue } from './readingContext'

const initialArticleListState: AsyncState<ArticleSummary[]> = {
  data: [],
  status: 'idle',
  error: null,
}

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
