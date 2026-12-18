import { createContext } from 'react'
import type { ArticleSummary, AsyncState } from '../types'

export interface ReadingContextValue {
  articleListState: AsyncState<ArticleSummary[]>
  activeArticleId: string | null
  setActiveArticleId: (id: string | null) => void
  resetReadingState: () => void
}

export const ReadingContext = createContext<ReadingContextValue | null>(null)
