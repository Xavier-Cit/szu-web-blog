import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import ArticleComments from '../../src/features/interaction/components/ArticleComments'
import { createComment, listComments } from '../../src/services'
import type { ApiResponse, Comment } from '../../src/types'

vi.mock('../../src/store/useAuth', () => ({
  useAuth: () => ({ user: null }),
}))

vi.mock('../../src/services', () => ({
  createComment: vi.fn(),
  listComments: vi.fn(),
  getErrorMessage: (error: Error) => error.message,
}))

const parent: Comment = {
  id: 'parent',
  articleId: 'article-001',
  parentId: null,
  authorName: '小林',
  content: '原始评论',
  createdAt: '2026-12-17T08:00:00.000Z',
}

const reply: Comment = {
  ...parent,
  id: 'reply',
  parentId: parent.id,
  authorName: '小周',
  content: '回复内容',
}

function ok<T>(data: T): ApiResponse<T> {
  return { code: 0, message: 'success', data }
}

beforeEach(() => {
  vi.resetAllMocks()
})
afterEach(cleanup)

it('列表加载失败后可以重试并渲染评论', async () => {
  vi.mocked(listComments)
    .mockRejectedValueOnce(new Error('评论服务暂不可用'))
    .mockResolvedValueOnce(ok([parent]))

  render(<ArticleComments articleId={parent.articleId} />)
  await screen.findByText('评论服务暂不可用')
  fireEvent.click(screen.getByRole('button', { name: '重试' }))
  await screen.findByRole('heading', { name: '评论（1）' })
  expect(screen.getByText('原始评论')).toBeTruthy()
})

it('回复提交失败保留表单，重试成功后更新树与计数', async () => {
  vi.mocked(listComments)
    .mockResolvedValueOnce(ok([parent]))
    .mockResolvedValueOnce(ok([{ ...parent, replies: [reply] }]))
  vi.mocked(createComment)
    .mockRejectedValueOnce(new Error('回复发送失败'))
    .mockResolvedValueOnce(ok(reply))

  render(<ArticleComments articleId={parent.articleId} />)
  fireEvent.click(await screen.findByRole('button', { name: '回复 小林' }))
  fireEvent.change(screen.getByLabelText('昵称'), { target: { value: ' 小周 ' } })
  const content = screen.getByLabelText<HTMLTextAreaElement>('评论内容')
  fireEvent.change(content, { target: { value: ' 回复内容 ' } })
  fireEvent.click(screen.getByRole('button', { name: '发送回复' }))
  await screen.findByText('回复发送失败')
  expect(content.value).toBe(' 回复内容 ')
  fireEvent.click(screen.getByRole('button', { name: '发送回复' }))

  await screen.findByRole('heading', { name: '评论（2）' })
  expect(screen.getByText('回复内容')).toBeTruthy()
  await waitFor(() => expect(content.value).toBe(''))
  expect(createComment).toHaveBeenLastCalledWith({
    articleId: parent.articleId,
    parentId: parent.id,
    authorName: '小周',
    content: '回复内容',
  })
})
