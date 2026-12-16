import type { ArticleSummary, Category, Tag } from '../../../types'

/**
 * 发现模块的临时示例数据（成员 C）。
 *
 * ⚠️ 临时文件：成员 B 的 `src/mocks/` + `localStorage` 数据层就绪后，
 * 删除本文件，并把 `localDiscoverySource.ts` 换成基于 `src/services/` 的实现。
 * 在此之前，发现模块靠这份数据独立可跑、可演示，不与 B 的模块互相阻塞。
 *
 * 数据约束：不使用真实姓名 / 学号 / 邮箱，作者统一用 `user-author` 占位。
 */

const AUTHOR_ID = 'user-author'

export const demoCategories: Category[] = [
  {
    id: 'cat-frontend',
    name: '前端工程',
    slug: 'frontend',
    description: 'React、TypeScript 与构建工具相关的实践记录',
    articleCount: 0,
    createdAt: '2026-09-02T09:00:00.000Z',
  },
  {
    id: 'cat-learning',
    name: '学习方法',
    slug: 'learning',
    description: '拆解问题、复盘与复盘之后再行动',
    articleCount: 0,
    createdAt: '2026-09-06T09:00:00.000Z',
  },
  {
    id: 'cat-tooling',
    name: '工具与效率',
    slug: 'tooling',
    description: '编辑器、Git 与日常开发提效的小工具',
    articleCount: 0,
    createdAt: '2026-10-11T09:00:00.000Z',
  },
  {
    id: 'cat-essay',
    name: '随笔',
    slug: 'essay',
    description: '课程之外的一些想法与记录',
    articleCount: 0,
    createdAt: '2026-11-03T09:00:00.000Z',
  },
]

export const demoTags: Tag[] = [
  { id: 'tag-react', name: 'React', slug: 'react', articleCount: 0, createdAt: '2026-09-02T09:10:00.000Z' },
  { id: 'tag-ts', name: 'TypeScript', slug: 'typescript', articleCount: 0, createdAt: '2026-09-02T09:11:00.000Z' },
  { id: 'tag-css', name: 'CSS', slug: 'css', articleCount: 0, createdAt: '2026-09-18T09:10:00.000Z' },
  { id: 'tag-build', name: '构建工具', slug: 'build', articleCount: 0, createdAt: '2026-10-12T09:10:00.000Z' },
  { id: 'tag-retro', name: '复盘', slug: 'retro', articleCount: 0, createdAt: '2026-09-06T09:12:00.000Z' },
  { id: 'tag-git', name: 'Git', slug: 'git', articleCount: 0, createdAt: '2026-10-20T09:12:00.000Z' },
]

interface ArticleSeed {
  id: string
  title: string
  summary: string
  categoryId: string
  tagIds: string[]
  publishedAt: string
  viewCount: number
  likeCount: number
  commentCount: number
}

const articleSeeds: ArticleSeed[] = [
  {
    id: 'article-001',
    title: '用 React 19 重构一个博客首页：先定契约再写页面',
    summary: '把数据结构先写成 TypeScript 接口，页面就能并行开发。这篇记录我们组怎么用类型契约避免返工。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-react', 'tag-ts'],
    publishedAt: '2026-12-08T02:30:00.000Z',
    viewCount: 126,
    likeCount: 18,
    commentCount: 4,
  },
  {
    id: 'article-002',
    title: 'React Context 也能管好全局状态：三个真实取舍',
    summary: '不引入状态库的前提下，怎么划分 Provider 边界、避免整棵树重渲染。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-react'],
    publishedAt: '2026-11-29T07:10:00.000Z',
    viewCount: 98,
    likeCount: 12,
    commentCount: 3,
  },
  {
    id: 'article-003',
    title: 'CSS 变量 + CSS Modules：不装 UI 库也能有设计系统',
    summary: '把颜色、间距、圆角收进变量文件，组件只引用语义变量，换主题只改一处。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-css'],
    publishedAt: '2026-11-15T03:00:00.000Z',
    viewCount: 210,
    likeCount: 26,
    commentCount: 6,
  },
  {
    id: 'article-004',
    title: 'Vite 构建慢？先看这五个常被忽略的配置',
    summary: '依赖预构建、按需引入、构建产物分析，按影响排序的排查顺序。',
    categoryId: 'cat-tooling',
    tagIds: ['tag-build'],
    publishedAt: '2026-10-27T11:40:00.000Z',
    viewCount: 176,
    likeCount: 21,
    commentCount: 2,
  },
  {
    id: 'article-005',
    title: 'Git 分支策略：四个人两周怎么不打架',
    summary: '一人一分支、契约文件加锁、PR 必填自查项，附我们踩过的冲突案例。',
    categoryId: 'cat-tooling',
    tagIds: ['tag-git'],
    publishedAt: '2026-10-09T06:20:00.000Z',
    viewCount: 143,
    likeCount: 15,
    commentCount: 5,
  },
  {
    id: 'article-006',
    title: '复习不是重看一遍：我的四步复盘法',
    summary: '记录卡点、写清判断依据、补边界用例，最后才回看资料。',
    categoryId: 'cat-learning',
    tagIds: ['tag-retro'],
    publishedAt: '2026-09-21T01:15:00.000Z',
    viewCount: 305,
    likeCount: 41,
    commentCount: 9,
  },
  {
    id: 'article-007',
    title: '把一个需求拆到能动手：任务粒度控制的经验',
    summary: '任务超过两小时就再拆一层，拆到「一句话说清完成标准」为止。',
    categoryId: 'cat-learning',
    tagIds: ['tag-retro'],
    publishedAt: '2026-09-08T08:45:00.000Z',
    viewCount: 187,
    likeCount: 23,
    commentCount: 3,
  },
  {
    id: 'article-008',
    title: '课程之外：为什么我开始写技术博客',
    summary: '写作逼着我把「大概懂了」变成「能讲清楚」，这是最直接的收益。',
    categoryId: 'cat-essay',
    tagIds: [],
    publishedAt: '2026-12-01T10:05:00.000Z',
    viewCount: 64,
    likeCount: 9,
    commentCount: 1,
  },
  {
    id: 'article-009',
    title: 'TypeScript 严格模式踩坑记录（持续更新）',
    summary: '索引访问、可选属性、泛型推断，三条最容易写错的规则。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-ts'],
    publishedAt: '2026-12-12T04:00:00.000Z',
    viewCount: 41,
    likeCount: 5,
    commentCount: 0,
  },
]

export const demoArticles: ArticleSummary[] = articleSeeds.map((seed) => ({
  id: seed.id,
  title: seed.title,
  summary: seed.summary,
  status: 'published',
  authorId: AUTHOR_ID,
  categoryId: seed.categoryId,
  tagIds: seed.tagIds,
  viewCount: seed.viewCount,
  likeCount: seed.likeCount,
  favoriteCount: 0,
  commentCount: seed.commentCount,
  createdAt: seed.publishedAt,
  updatedAt: seed.publishedAt,
  publishedAt: seed.publishedAt,
}))