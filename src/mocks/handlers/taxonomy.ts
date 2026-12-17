import type { Category, Tag } from '../../types'
import { getDb, persist } from '../db'
import {
  conflict,
  defineRoutes,
  notFound,
  ok,
  requireAuthor,
  validation,
  type MockContext,
  type MockRoute,
} from '../http'
import type { DbShape } from '../schema'

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

const SLUG_PATTERN = /^[a-z0-9-]+$/

function normalizeSlug(
  items: Array<{ id: string; slug: string }>,
  rawSlug: unknown,
  currentId?: string,
): string {
  const slug = str(rawSlug).toLowerCase()
  if (!slug) throw validation('slug 不能为空')
  if (!SLUG_PATTERN.test(slug)) throw validation('slug 只能包含小写字母、数字和连字符')
  if (items.some((item) => item.slug === slug && item.id !== currentId)) {
    throw conflict(`slug「${slug}」已被占用，请换一个`)
  }
  return slug
}

function nextId(prefix: string, items: Array<{ id: string }>): string {
  const used = new Set(items.map((item) => item.id))
  let index = items.length + 1
  while (used.has(`${prefix}-${index}`)) index += 1
  return `${prefix}-${index}`
}

/** articleCount 只统计已发布文章，与前台分类 / 标签页展示的文章数保持一致 */
function withCategoryCount(db: DbShape, category: Category): Category {
  const articleCount = db.articles.filter(
    (article) => article.status === 'published' && article.categoryId === category.id,
  ).length
  return { ...category, articleCount }
}

function withTagCount(db: DbShape, tag: Tag): Tag {
  const articleCount = db.articles.filter(
    (article) => article.status === 'published' && article.tagIds.includes(tag.id),
  ).length
  return { ...tag, articleCount }
}

export const taxonomyRoutes: MockRoute[] = [
  ...defineRoutes('/categories', [
    [
      'GET',
      '/',
      () => {
        const db = getDb()
        return ok(db.categories.map((category) => withCategoryCount(db, category)))
      },
    ],
    [
      'POST',
      '/',
      (ctx: MockContext) => {
        requireAuthor(ctx)
        const db = getDb()
        const name = str(ctx.body.name)
        if (!name) throw validation('分类名称不能为空')
        if (name.length > 20) throw validation('分类名称不能超过 20 个字符')
        const slug = normalizeSlug(db.categories, ctx.body.slug)
        const now = new Date().toISOString()
        const category: Category = {
          id: nextId('cat', db.categories),
          name,
          slug,
          description: str(ctx.body.description) || undefined,
          articleCount: 0,
          createdAt: now,
        }
        db.categories.push(category)
        persist()
        return ok(withCategoryCount(db, category))
      },
    ],
    [
      'PUT',
      '/:id',
      (ctx: MockContext) => {
        requireAuthor(ctx)
        const db = getDb()
        const category = db.categories.find((item) => item.id === ctx.params.id)
        if (!category) throw notFound('分类不存在或已被删除')

        if (ctx.body.name !== undefined) {
          const name = str(ctx.body.name)
          if (!name) throw validation('分类名称不能为空')
          if (name.length > 20) throw validation('分类名称不能超过 20 个字符')
          category.name = name
        }
        if (ctx.body.slug !== undefined) {
          category.slug = normalizeSlug(db.categories, ctx.body.slug, category.id)
        }
        if (ctx.body.description !== undefined) {
          category.description = str(ctx.body.description) || undefined
        }
        persist()
        return ok(withCategoryCount(db, category))
      },
    ],
    [
      'DELETE',
      '/:id',
      (ctx: MockContext) => {
        requireAuthor(ctx)
        const db = getDb()
        const category = db.categories.find((item) => item.id === ctx.params.id)
        if (!category) throw notFound('分类不存在或已被删除')

        const affected = db.articles.filter((article) => article.categoryId === category.id).length
        if (affected > 0) {
          throw conflict(`「${category.name}」下还有 ${affected} 篇文章，请先迁移文章再删除`)
        }
        db.categories = db.categories.filter((item) => item.id !== category.id)
        persist()
        return ok(null)
      },
    ],
  ]),

  ...defineRoutes('/tags', [
    [
      'GET',
      '/',
      () => {
        const db = getDb()
        return ok(db.tags.map((tag) => withTagCount(db, tag)))
      },
    ],
    [
      'POST',
      '/',
      (ctx: MockContext) => {
        requireAuthor(ctx)
        const db = getDb()
        const name = str(ctx.body.name)
        if (!name) throw validation('标签名称不能为空')
        if (name.length > 16) throw validation('标签名称不能超过 16 个字符')
        const slug = normalizeSlug(db.tags, ctx.body.slug)
        const tag: Tag = {
          id: nextId('tag', db.tags),
          name,
          slug,
          articleCount: 0,
          createdAt: new Date().toISOString(),
        }
        db.tags.push(tag)
        persist()
        return ok(withTagCount(db, tag))
      },
    ],
    [
      'PUT',
      '/:id',
      (ctx: MockContext) => {
        requireAuthor(ctx)
        const db = getDb()
        const tag = db.tags.find((item) => item.id === ctx.params.id)
        if (!tag) throw notFound('标签不存在或已被删除')

        if (ctx.body.name !== undefined) {
          const name = str(ctx.body.name)
          if (!name) throw validation('标签名称不能为空')
          if (name.length > 16) throw validation('标签名称不能超过 16 个字符')
          tag.name = name
        }
        if (ctx.body.slug !== undefined) {
          tag.slug = normalizeSlug(db.tags, ctx.body.slug, tag.id)
        }
        persist()
        return ok(withTagCount(db, tag))
      },
    ],
    [
      'DELETE',
      '/:id',
      (ctx: MockContext) => {
        requireAuthor(ctx)
        const db = getDb()
        const tag = db.tags.find((item) => item.id === ctx.params.id)
        if (!tag) throw notFound('标签不存在或已被删除')

        const affected = db.articles.filter((article) => article.tagIds.includes(tag.id)).length
        if (affected > 0) {
          throw conflict(`「${tag.name}」已被 ${affected} 篇文章使用，请先解除关联再删除`)
        }
        db.tags = db.tags.filter((item) => item.id !== tag.id)
        persist()
        return ok(null)
      },
    ],
  ]),
]
