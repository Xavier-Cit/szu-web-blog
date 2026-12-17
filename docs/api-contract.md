# 跨模块数据结构与接口约定（docs/api-contract.md）

> **唯一事实来源是 `src/types/`**。本文件只是与代码对齐的文字版说明书，供 4 人协作和 AI Agent 阅读。
> 业务代码统一从 barrel `src/types` 导入类型（见 `src/types/index.ts`），禁止在页面里重复定义同构接口。
> 若改动 `src/types/*`，必须在同一次提交里同步更新本文件（见 [`collaboration.md`](./collaboration.md) 第 6 节）。

---

## 1. 文章：`Article` / `ArticleSummary` / `ArticleStatus`

来源：`src/types/article.ts`

```ts
type ArticleStatus = 'draft' | 'published'

interface Article {
  id: string
  title: string
  summary: string
  content: string          // Markdown 原文
  coverUrl?: string
  status: ArticleStatus
  authorId: string
  categoryId: string
  tagIds: string[]
  viewCount: number
  likeCount: number
  favoriteCount: number
  commentCount: number
  createdAt: string        // ISO 8601
  updatedAt: string
  publishedAt?: string     // 发布时写入，ISO 8601
}

type ArticleSummary = Omit<Article, 'content'>
```

- `Article` 是文章**完整体**，含 Markdown 正文 `content`，用于详情 / 编辑。
- `ArticleSummary` 是文章**列表体**，= `Article` 去掉 `content`，用于首页、归档、搜索等列表，避免把正文一起拉取。
- `status` 语义：
  - `published`：已发布，**前台只展示这种状态**的文章。
  - `draft`：草稿，仅后台可见、可编辑。
  - **草稿链接的访客访问策略（直接访问 `/articles/:id` 时草稿该如何处理）由 A 在 `feature/article-reading` 阶段确定并记录理由**，本阶段不预设结论，任何人不许虚构。
- 计数类字段（`viewCount` / `likeCount` / `favoriteCount` / `commentCount`）为快照数字，由互动模块（D）负责维护。
- `authorId`、`categoryId`、`tagIds` 为关联 ID，分别指向 `User.id`、`Category.id`、`Tag.id`。

---

## 2. 用户：`User` / `UserRole`

来源：`src/types/user.ts`

```ts
type UserRole = 'author' | 'guest'

interface User {
  id: string
  username: string
  displayName: string
  role: UserRole
  avatarUrl?: string
  bio?: string
}
```

- `author`：博主 / 作者，可进入写作后台（`/admin/*`）、创建发布文章。
- `guest`：访客，只读前台内容，可评论 / 点赞 / 收藏。
- 权限判断基于 `role`，由 B 的 `AuthProvider` 统一维护登录态；不要在页面里各自解析 Token。

---

## 3. 分类与标签：`Category` / `Tag`

来源：`src/types/taxonomy.ts`

```ts
interface Category {
  id: string
  name: string
  slug: string
  description?: string
  articleCount: number
  createdAt: string        // ISO 8601
}

interface Tag {
  id: string
  name: string
  slug: string
  articleCount: number
  createdAt: string        // ISO 8601
}
```

- `slug` 为 URL 友好标识；`articleCount` 为派生统计字段，由 B 的数据层维护。
- `Category` 与 `Tag` 都通过 `id` 与 `Article.categoryId` / `Article.tagIds` 关联。
- C 负责 `/categories`、`/tags` 的展示和 `/admin/taxonomy` 的分类、标签管理，管理页通过 `DiscoverySource` 读写。B 后续负责对应的 API 契约、Mock API 和请求层，并与 C 对齐接入方式。

---

## 4. 评论：`Comment`

来源：`src/types/comment.ts`

```ts
interface Comment {
  id: string
  articleId: string
  parentId: string | null   // null 表示顶层评论
  authorName: string
  content: string
  createdAt: string         // ISO 8601
  replies?: Comment[]       // 子评论，支持多级回复
}
```

- `parentId`：指向父评论 `id`；为 `null` 表示顶层评论。
- `replies`：可选的子评论数组，结构递归，因此支持**多级回复**；互动模块（D）渲染时按 `parentId` 组织树。
- `articleId` 指向所属 `Article.id`。
- 评论不引用 `User.id`，访客以匿名 `authorName` 发表；**禁止在示例数据中写真实姓名**，用 `guest` / `访客A` 等占位。

---

## 5. 统一响应与分页：`ApiResponse<T>` / `PaginatedResult<T>`

来源：`src/types/api.ts`

```ts
interface ApiResponse<T> {
  code: number             // 0 表示成功，非 0 表示失败
  message: string
  data: T
}

interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number             // 当前页，从 1 开始
  pageSize: number
}
```

- 所有请求层（B 实现）的返回都包成 `ApiResponse<T>`：**`code === 0` 为成功，非 0 为失败**，错误信息看 `message`。
- 列表类接口在 `data` 里放 `PaginatedResult<T>`，例如 `ApiResponse<PaginatedResult<ArticleSummary>>`。
- 无返回体时约定 `data` 为 `null`（即 `ApiResponse<null>`）。
- 请求层统一拆包：成功返回 `data`，失败抛出带 `message` 的错误，页面不直接判断 `code`。

---

## 6. 统一异步态：`RequestStatus` / `AsyncState<T>`

来源：`src/types/api.ts`

```ts
type RequestStatus = 'idle' | 'loading' | 'success' | 'error'

interface AsyncState<T> {
  data: T | null
  status: RequestStatus
  error: string | null
}
```

四态与展示约定：

| status | 含义 | UI 约定 |
| --- | --- | --- |
| `idle` | 未发起请求 | 初始态；列表数据可初始化为 `[]`，详情为 `null` |
| `loading` | 请求进行中 | 展示骨架屏 / 加载提示，保留旧数据避免闪烁 |
| `success` | 请求成功 | `error` 为 `null`，按 `data` 渲染；见下方空数据约定 |
| `error` | 请求失败 | `error` 为错误信息，展示错误提示并提供「重试」入口 |

- **空数据约定**：`status === 'success'` 但 `data` 为 `null`、空数组 `[]` 或 `PaginatedResult.items` 为空时，统一展示空状态（C 提供的 `Empty` 组件），**不要误判为错误**。
- **异常约定**：只有 `status === 'error'` 才视为失败；禁止用 `data === null` 推断失败。
- 跨页面共享的异步态放全局 Store（如 A 的 `readingStore` 中的 `articleListState`）；仅单页内部的临时状态留在组件局部 `useState`。

---

## 7. 建议的 `services/` 函数契约清单（由 B 实现，**尚未写入仓库**）

> 以下为**建议命名与签名**，不是现有代码。B 在 `feature/article-editor` 上负责具体实现，
> 数据源为 `src/mocks/` + `localStorage` 持久化；统一返回 `ApiResponse<T>` / `PaginatedResult<T>`。
> 入参中的「payload」为对象字面量，字段以上面各接口为准，不新增导出类型。

**文章 CRUD / 发布**

- `getArticleList(params?: { page?: number; pageSize?: number; status?: ArticleStatus; categoryId?: string; tagId?: string; keyword?: string }): Promise<ApiResponse<PaginatedResult<ArticleSummary>>>`
  —— 前台调用只取 `status: 'published'`；后台可按 `status` 过滤草稿。
- `getArticleById(id: string): Promise<ApiResponse<Article>>`
- `createArticle(payload: Omit<Article, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt' | 'viewCount' | 'likeCount' | 'favoriteCount' | 'commentCount'>): Promise<ApiResponse<Article>>`
- `updateArticle(id: string, payload: Partial<Article>): Promise<ApiResponse<Article>>`
- `deleteArticle(id: string): Promise<ApiResponse<null>>`
- `publishArticle(id: string): Promise<ApiResponse<Article>>` —— 置 `status: 'published'` 并写 `publishedAt`。
- `unpublishArticle(id: string): Promise<ApiResponse<Article>>` —— 撤回为草稿。

**分类 / 标签 CRUD**

- `listCategories(): Promise<ApiResponse<Category[]>>`
- `listTags(): Promise<ApiResponse<Tag[]>>`
- `createCategory(payload) / updateCategory(id, payload) / deleteCategory(id)`
- `createTag(payload) / updateTag(id, payload) / deleteTag(id)`
- `getArticlesByCategory(categoryId: string): Promise<ApiResponse<ArticleSummary[]>>`
- `getArticlesByTag(tagId: string): Promise<ApiResponse<ArticleSummary[]>>`

**评论 / 点赞 / 收藏**

- `listComments(articleId: string): Promise<ApiResponse<Comment[]>>` —— 返回顶层评论，子评论放在 `replies`。
- `createComment(payload: { articleId: string; parentId: string | null; authorName: string; content: string }): Promise<ApiResponse<Comment>>`
- `toggleLike(articleId: string): Promise<ApiResponse<Article>>` —— 维护 `likeCount`。
- `toggleFavorite(articleId: string): Promise<ApiResponse<Article>>` —— 维护 `favoriteCount`。

**登录鉴权**

- `login(payload: { username: string; password: string }): Promise<ApiResponse<User>>`
- `logout(): Promise<ApiResponse<null>>`
- `getCurrentUser(): Promise<ApiResponse<User | null>>`

> 说明：评论树由 D 消费、发现数据由 C 消费，但**请求层实现与 mock 持久化统一由 B 提供**，避免多处重复造轮子。消费方只依赖本文件的函数契约与 `src/types` 的类型。
