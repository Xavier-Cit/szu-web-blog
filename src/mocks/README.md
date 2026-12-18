# Mock 数据目录（`src/mocks/`）

负责人：B。基于 `localStorage` 的本地 Mock API，实现 `docs/api-contract.md` 第 7 节的全部接口，
供前台与后台在没有真实后端时直接联调。

## 1. 工作方式

`src/services/http.ts` 的 `request()` 在 `VITE_USE_MOCK !== 'false'` 时调用本目录的
`mockTransport(method, url, body, token)`，不再发起真实网络请求：

- `index.ts`：正则路由表 + 模拟延迟（默认 160–300ms，可用 `VITE_MOCK_DELAY` 覆盖）+ 异常转统一响应体。
- `http.ts`：`defineRoutes`、`MockError`、`ok`、`requireAuth` / `requireAuthor`、`parsePaging`、
  错误码常量（`40000` 参数错误、`40100` 未登录、`40300` 无权限、`40400` 不存在、`40900` 冲突、`42200` 校验失败、`50000` 服务异常）。
- `schema.ts` / `db.ts` / `seed.ts`：数据结构、读写与初始数据。
- `handlers/`：按领域拆分 `auth.ts`、`articles.ts`、`taxonomy.ts`、`comments.ts`、`favorites.ts`。
- `helpers.ts`：`toPublicUser` 等公共转换。

## 2. 数据与持久化

- 存储键：`szu-web-blog:mock-db:v1`（整个数据库 JSON）；登录令牌键 `szu-web-blog:token:v1`（由 `src/services/token.ts` 管理）。
- 首次访问自动用 `seed.ts` 的 `createSeed()` 初始化；结构校验失败或写入异常时降级为内存数据，不阻塞页面。
- 重置数据：控制台执行 `window.__resetMockDb()` 后刷新。

初始数据：

| 类型 | 数量 | 说明 |
| --- | --- | --- |
| 用户 | 2 | `author / 123456`（author）、`guest / 123456`（guest） |
| 分类 | 4 | 前端开发、学习笔记、工具效率、随笔 |
| 标签 | 6 | React、TypeScript、CSS、构建工具、复盘、Git |
| 文章 | 11 | 9 篇已发布 `article-001..009`（沿用 C 的 demo 标题与分类/标签/时间/计数），2 篇草稿 `article-010/011` |
| 评论 | 按 `commentCount` 生成 | 扁平存储，读取时由 `handlers/comments.ts` 组装成带 `replies` 的树 |

## 3. 主要业务规则

- 文章列表默认只返回已发布；`status=draft` 需 `author` 身份。按 `publishedAt ?? createdAt` 倒序。
- 草稿仅作者可读；未发布文章不参与分类/标签的 `articleCount`。
- 发布写 `publishedAt`；撤回改回 `draft` 并保留原 `publishedAt` 记录。
- 删除文章同时清理其评论、点赞、收藏记录。
- 分类/标签的 `slug` 仅允许 `/^[a-z0-9-]+$/` 且唯一；分类下有文章、标签被文章使用、或 slug 被占用时返回 `40900` 并给出中文提示。
- 评论：`authorName` ≤ 30 字、`content` ≤ 500 字；只能评论已发布文章；回复目标不存在返回 `40000`；写入后重算 `article.commentCount`。
- 点赞按浏览器切换。收藏按登录账号保存，通过 PUT / DELETE 设置目标状态，只允许操作已发布文章。旧版浏览器收藏没有账号归属，升级后保留文章、登录会话及其他互动，收藏按账号重新记录。
- 鉴权：`POST /auth/login` 成功后写入 `db.sessions[token]` 并保存到 localStorage；`GET /auth/me` 未登录返回 `data: null`（不抛错）。

## 4. 约定

- Mock 数据结构遵守 `src/types`，对外返回的 `User` 不含密码字段。
- 消费方只通过 `src/services` 调用，不直接引用 `src/mocks`，以便后续替换真实后端。
