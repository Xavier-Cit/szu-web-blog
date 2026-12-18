# 请求层目录（`src/services/`）

负责人：B。统一封装请求、响应拆包、错误处理与鉴权令牌；业务页面只从这里导入接口函数。

## 1. 文件说明

| 文件 | 内容 |
| --- | --- |
| `http.ts` | `request<T>(method, path, options)`、`ApiError`、`ok<T>`、`getErrorMessage(err, fallback)` |
| `token.ts` | `getToken / setToken / clearToken`，存储键 `szu-web-blog:token:v1` |
| `articles.ts` | 文章列表/详情/增删改、发布、撤回、按分类/标签取文章 |
| `taxonomy.ts` | 分类、标签的增删改查 |
| `comments.ts` | 评论列表、发表与回复、读取与切换点赞状态 |
| `favorites.ts` | 按账号查询、收藏及取消收藏 |
| `auth.ts` | `login`、`logout`、`getCurrentUser` |
| `index.ts` | 统一出口，页面从 `../../services` 一行导入 |

## 2. 调用约定

```ts
import { getArticleList, getErrorMessage } from '../../../services'

try {
  const { data } = await getArticleList({ status: 'draft', page: 1, pageSize: 6 })
  setItems(data.items)
} catch (err) {
  setError(getErrorMessage(err, '加载失败，请稍后重试'))
}
```

- 所有函数返回 `ApiResponse<T>`（`{ code, message, data }`），成功时 `code === 0`，调用方取 `response.data`。
- 失败统一抛出 `ApiError`，含 `code`（业务码）、`message`（可直接展示的中文提示）、`status`（HTTP 状态码）。
- Mock 请求使用浏览器内的演示令牌；Mock 登录通过 `noAuth: true` 跳过旧令牌。真实请求通过同源 Cookie 使用 B 的登录会话。
- Mock 开关：`VITE_USE_MOCK !== 'false'` 时走 `src/mocks/index.ts`，否则 `fetch` 真实接口；
  真实请求支持 `VITE_API_BASE` 与超时 `VITE_API_TIMEOUT`（默认 10s）。
- 错误文案优先取服务端 `message`，网络异常/超时给出中文兜底文案，不把原始异常抛给 UI。

## 3. 与文档的关系

函数签名与路径以 `docs/api-contract.md` 第 7 节为准，入参/出参类型全部来自 `src/types`。
返回类型说明：

- `getArticleList` 返回 `PaginatedResult<ArticleSummary>`（列表项不含 `content`）。
- `listComments` 返回顶层评论数组，子评论挂在 `replies`。
- `getCurrentUser` 未登录时返回 `{ data: null }` 而不抛错，便于 `AuthProvider` 初始化。
