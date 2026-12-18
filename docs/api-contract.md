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
  - 前台详情页只展示已发布文章。未登录、无权限读取草稿、文章不存在或已撤回时统一提示“文章不存在或已下架”，避免从页面提示推断草稿是否存在。作者通过后台编辑器查看草稿。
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

## 7. `services/` 函数契约清单（B 已实现，见 `feature/article-editor`）

> 已落地于 `src/services/`（统一出口 `src/services/index.ts`），数据源为 `src/mocks/` + `localStorage` 持久化，
> 实现说明见 `src/services/README.md` 与 `src/mocks/README.md`。
> 函数签名与下方一致：成功返回 `ApiResponse<T>`（调用方取 `response.data`）；
> 失败统一抛出 `ApiError { code, message, status }`，`message` 可直接展示。

**文章 CRUD / 发布**

- `getArticleList(params?: { page?: number; pageSize?: number; status?: ArticleStatus; categoryId?: string; tagId?: string; keyword?: string }): Promise<ApiResponse<PaginatedResult<ArticleSummary>>>`
  —— 默认只返回 `published`；`status: 'draft'` 需 `author` 身份；按 `publishedAt ?? createdAt` 倒序。
- `getArticleById(id: string): Promise<ApiResponse<Article>>` —— 草稿仅作者可读，否则 `40300`。
- `createArticle(payload: Omit<Article, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt' | 'viewCount' | 'likeCount' | 'favoriteCount' | 'commentCount'>): Promise<ApiResponse<Article>>`
- `updateArticle(id: string, payload: Partial<Omit<Article, 'id' | 'createdAt' | 'authorId' | 'viewCount' | 'likeCount' | 'favoriteCount' | 'commentCount'>>): Promise<ApiResponse<Article>>`
- `deleteArticle(id: string): Promise<ApiResponse<null>>` —— 同时清理该文章的评论、点赞、收藏记录。
- `publishArticle(id: string): Promise<ApiResponse<Article>>` —— 置 `status: 'published'` 并写 `publishedAt`。
- `unpublishArticle(id: string): Promise<ApiResponse<Article>>` —— 撤回为草稿。
- `toggleLike(articleId: string): Promise<ApiResponse<Article>>` —— 切换当前浏览器的点赞状态，维护 `likeCount`。
- `getLikeState(articleId: string): Promise<ApiResponse<LikeState>>` —— 读取 `{ liked, likeCount }`，用于首次加载、刷新与切换请求失败后恢复状态。点赞读写只接受已发布文章，文章不存在或未发布返回 `40400`。

**收藏**

- `listFavorites(): Promise<ApiResponse<FavoriteArticle[]>>` —— 按收藏时间从新到旧，列出当前会话账号收藏的已发布文章。每条为 `{ id: string; title: string }`，无收藏时返回空数组，未登录返回 `40100`。
- `getFavoriteState(articleId: string): Promise<ApiResponse<FavoriteState>>` —— 读取当前账号的收藏状态。
- `setFavorite(articleId: string, favorited: boolean): Promise<ApiResponse<FavoriteState>>` —— `true` 收藏、`false` 取消，重复提交同一状态只产生一条记录或保持未收藏。
- `FavoriteState` 为 `{ favorited: boolean; favoriteCount: number }`。账号由会话确定，`favoriteCount` 为该文章的收藏总数。仅已登录用户可访问已发布文章的收藏接口，未登录返回 `40100`，草稿或不存在的文章返回 `40400`。
- Mock 在同一浏览器内按账号保存收藏。真实收藏路由和 SQLite 迁移位于 `server/favorites/`，接入 B 的真实会话与共享文章数据库后支持跨设备。

**分类 / 标签 CRUD**

- `listCategories(): Promise<ApiResponse<Category[]>>` / `listTags(): Promise<ApiResponse<Tag[]>>`
- `createCategory(payload: { name: string; slug: string; description?: string }): Promise<ApiResponse<Category>>`
- `updateCategory(id: string, payload: Partial<{ name: string; slug: string; description: string }>): Promise<ApiResponse<Category>>`
- `deleteCategory(id: string): Promise<ApiResponse<null>>` —— 分类下仍有文章时返回 `40900`。
- `createTag(payload: { name: string; slug: string }): Promise<ApiResponse<Tag>>`
- `updateTag(id: string, payload: Partial<{ name: string; slug: string }>): Promise<ApiResponse<Tag>>`
- `deleteTag(id: string): Promise<ApiResponse<null>>` —— 标签仍被文章使用时返回 `40900`。
- `getArticlesByCategory(categoryId: string): Promise<ApiResponse<ArticleSummary[]>>` / `getArticlesByTag(tagId: string): Promise<ApiResponse<ArticleSummary[]>>`
  —— 内部等价于 `getArticleList({ categoryId / tagId, status: 'published', page: 1, pageSize: 100 }).data.items`。

**评论**

- `listComments(articleId: string): Promise<ApiResponse<Comment[]>>` —— 读取已发布文章的顶层评论，子评论放在 `replies`。
- `createComment(payload: { articleId: string; parentId: string | null; authorName: string; content: string }): Promise<ApiResponse<Comment>>`
  —— 写入后重算 `article.commentCount`。

**登录鉴权**

- `login(payload: { username: string; password: string }): Promise<ApiResponse<User>>` —— Mock 写入本地演示令牌（`szu-web-blog:token:v1`），真实 API 通过同源 Cookie 管理会话。
- `logout(): Promise<ApiResponse<null>>`
- `getCurrentUser(): Promise<ApiResponse<User | null>>` —— 未登录返回 `data: null`，不抛错。

**Mock 路由表（路径均相对于 `VITE_API_BASE`，默认 `/api`）**

| 方法 | 路径 | 鉴权 | 对应函数 |
| --- | --- | --- | --- |
| GET | `/articles` | 公开（`status=draft` 需 author） | `getArticleList` |
| GET | `/articles/:id` | 草稿需 author | `getArticleById` |
| POST | `/articles` | author | `createArticle` |
| PUT | `/articles/:id` | author | `updateArticle` |
| DELETE | `/articles/:id` | author | `deleteArticle` |
| POST | `/articles/:id/publish` | author | `publishArticle` |
| POST | `/articles/:id/unpublish` | author | `unpublishArticle` |
| GET | `/articles/:id/like` | 公开，文章已发布 | `getLikeState` |
| POST | `/articles/:id/like` | 公开，文章已发布 | `toggleLike` |
| GET | `/articles/:id/favorite` | 已登录，文章已发布 | `getFavoriteState` |
| PUT / DELETE | `/articles/:id/favorite` | 已登录，文章已发布 | `setFavorite` |
| GET | `/favorites` | 已登录 | `listFavorites` |
| GET / POST | `/categories` | 读公开 / 写 author | `listCategories` / `createCategory` |
| PUT / DELETE | `/categories/:id` | author | `updateCategory` / `deleteCategory` |
| GET / POST | `/tags` | 读公开 / 写 author | `listTags` / `createTag` |
| PUT / DELETE | `/tags/:id` | author | `updateTag` / `deleteTag` |
| GET | `/comments?articleId=` | 公开，文章已发布 | `listComments` |
| POST | `/comments` | 公开（需 `authorName`） | `createComment` |
| POST | `/auth/login` | 公开 | `login` |
| POST | `/auth/logout` | 已登录 | `logout` |
| GET | `/auth/me` | 公开（未登录 `data: null`） | `getCurrentUser` |

**统一错误码（`ApiError.code`）**

| code | 含义 | 典型场景 |
| --- | --- | --- |
| `0` | 成功 | —— |
| `40000` | 参数错误 | 缺少必填字段、回复的评论不存在、分页参数非法 |
| `40100` | 未登录 / 凭证无效 | 未携带或携带失效令牌访问需登录接口 |
| `40300` | 无权限 | `guest` 访问后台接口、读取他人草稿 |
| `40400` | 资源不存在 | 文章 / 分类 / 标签 / 评论不存在 |
| `40900` | 冲突 | slug 重复、分类有文章、标签被使用 |
| `42200` | 校验失败 | 标题超长、摘要超长、正文为空 |
| `50000` | 服务异常 | Mock 未捕获异常、真实请求超时 / 网络异常 |

> 说明：评论树由 D 消费、发现数据由 C 消费，但**请求层实现与 mock 持久化统一由 B 提供**，避免多处重复造轮子。消费方只依赖本文件的函数契约与 `src/types` 的类型。
> 当前 C 的 `DiscoveryProvider` 已通过 `src/features/discovery/data/servicesDiscoverySource.ts` 接入本服务层；
> D 的互动模块可直接复用 `listComments` / `createComment` / `getLikeState` / `toggleLike` / `getFavoriteState` / `setFavorite`。
