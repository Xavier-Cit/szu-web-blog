import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import AboutPage from '../../src/features/interaction/pages/AboutPage'
import { getArticleList } from '../../src/services'
import type { ArticleSummary } from '../../src/types'

vi.mock('../../src/services', () => ({
  getArticleList: vi.fn(),
}))

afterEach(cleanup)

const item = (
  id: string,
  title: string,
  authorId: string,
  status: ArticleSummary['status'],
): ArticleSummary => ({
  id,
  title,
  summary: '',
  status,
  authorId,
  categoryId: 'category-1',
  tagIds: [],
  viewCount: 0,
  likeCount: 0,
  commentCount: 0,
  favoriteCount: 0,
  createdAt: '2026-12-01T09:00:00.000Z',
  updatedAt: '2026-12-01T09:00:00.000Z',
})

it('按 API 实际分页大小读取博主的已发布文章', async () => {
  vi.mocked(getArticleList)
    .mockResolvedValueOnce({
      code: 0,
      message: 'success',
      data: {
        items: [
          item('other-article', '另一位作者的文章', 'another-author', 'published'),
          item('draft-article', '尚未发布的草稿', 'user-author', 'draft'),
        ],
        page: 1,
        pageSize: 2,
        total: 3,
      },
    })
    .mockResolvedValueOnce({
      code: 0,
      message: 'success',
      data: {
        items: [item('published-article', '第二页的博主文章', 'user-author', 'published')],
        page: 2,
        pageSize: 2,
        total: 3,
      },
    })

  render(
    <MemoryRouter>
      <AboutPage />
    </MemoryRouter>,
  )

  const article = await screen.findByRole('link', { name: '第二页的博主文章' })
  expect(article.getAttribute('href')).toBe('/articles/published-article')
  expect(screen.queryByText('另一位作者的文章')).toBeNull()
  expect(screen.queryByText('尚未发布的草稿')).toBeNull()
  expect(getArticleList).toHaveBeenLastCalledWith({ status: 'published', page: 2, pageSize: 100 })
})
