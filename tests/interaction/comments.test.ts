import { describe, expect, it } from 'vitest'
import { countComments, validateComment } from '../../src/features/interaction/comments'
import type { Comment } from '../../src/types'

function comment(id: string, parentId: string | null, replies?: Comment[]): Comment {
  return {
    id,
    parentId,
    replies,
    articleId: 'article-001',
    authorName: '读者',
    content: '读后感',
    createdAt: '2026-12-17T08:00:00.000Z',
  }
}

describe('评论数据', () => {
  it('去掉首尾空白后检查必填和长度边界', () => {
    expect(validateComment('  ', '内容')).toBe('请填写昵称')
    expect(validateComment('读者', ' \n ')).toBe('评论内容不能为空')
    expect(validateComment(' 名'.repeat(31), '内容')).toBe('昵称不能超过 30 个字符')
    expect(validateComment('读者', '字'.repeat(501))).toBe('评论不能超过 500 个字符')
    expect(validateComment(' ' + '名'.repeat(30), '字'.repeat(500) + ' ')).toBeNull()
  })

  it('评论总数包含所有层级回复', () => {
    expect(countComments([])).toBe(0)
    expect(
      countComments([
        comment('a', null, [comment('b', 'a', [comment('c', 'b')])]),
        comment('d', null),
      ]),
    ).toBe(4)
  })
})
