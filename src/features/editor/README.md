# 创作后台（`src/features/editor/`）

负责人：B。覆盖登录鉴权、Markdown 编辑器、草稿与发布管理，以及支撑这些页面的
`src/services/`（请求层）、`src/mocks/`（Mock API + localStorage 持久化）、
`src/store/auth*`（登录态）。

## 1. 页面与路由

| 路由 | 组件 | 说明 |
| --- | --- | --- |
| `/login` | `pages/LoginPage.tsx` | 用户名 + 密码登录，支持 `?redirect=` 站内回跳 |
| `/admin/articles` | `pages/AdminArticlesPage.tsx` | 文章管理：统计卡、全部/已发布/草稿标签页、搜索、分类筛选、分页、发布/撤回/删除 |
| `/admin/editor/:id?` | `pages/AdminEditorPage.tsx` | 新建（无 `id`）或编辑已有文章；编辑 / 分屏 / 预览三种视图 |
| `/admin/taxonomy` | C 的 `AdminTaxonomyPage` | 分类与标签管理（数据已切到统一 Mock） |

`/admin` 下全部路由由 `components/RequireAuthor.tsx` 守卫：未登录或角色为 `guest` 时
跳转 `/login?redirect=<当前路径>`，登录成功后自动回到原页面。

## 2. 演示账号

Mock 内置两个账号（见 `src/mocks/seed.ts`）：

| 用户名 | 密码 | 角色 | 登录后跳转 |
| --- | --- | --- | --- |
| `author` | `123456` | `author` | `/admin/articles` |
| `guest` | `123456` | `guest` | `/`（访问后台会被守卫拦回登录页） |

Mock 模式的登录页提供「填入演示账号」按钮，无需手输。

## 3. 编辑器能力

- 标题（必填，≤ 100 字）、分类（必选）、标签多选、摘要（≤ 300 字，留空自动截取正文前 120 字）、封面 URL 预览。
- 工具栏插入：H2、粗体、斜体、引用、行内代码、代码块、无序/有序列表、链接、分割线。
- 自写轻量 Markdown 渲染器 `utils/markdown.tsx`：输出 React 节点而非 HTML 字符串，
  天然规避 XSS；支持标题、段落、换行、强调、删除线、行内代码、代码块、引用、列表、链接（仅 `http/https`）、分割线。
- 草稿每 2.5 秒防抖自动保存；`Ctrl/⌘ + S` 手动保存；离开未保存内容时弹确认，刷新/关闭标签页触发 `beforeunload` 提醒。
- 已发布文章可「更新文章」或「撤回为草稿」；发布/撤回/离开均有确认弹窗。
- 保存状态实时提示：`保存中…` / `保存失败` / `有未保存的修改…` / `已保存 HH:mm` / `尚未保存`。

## 4. 数据层

```
页面 → src/services/*（业务函数） → src/services/http.ts request()
                                        ├─ VITE_USE_MOCK !== 'false' → src/mocks/index.ts mockTransport()
                                        └─ 否则 fetch(真实后端)
```

- 接口清单见 `docs/api-contract.md` 第 7 节；函数返回 `Promise<ApiResponse<T>>`（`{ code, message, data }`），
  页面从 `response.data` 取值；失败抛 `ApiError`（含 `code` / `message` / `status`），页面用 `getErrorMessage(err, fallback)` 取文案。
- Mock 数据持久化在 `localStorage` 的 `szu-web-blog:mock-db:v1`，登录令牌在 `szu-web-blog:token:v1`。
- 重置演示数据：在浏览器控制台执行 `window.__resetMockDb()` 后刷新。
- 关闭 Mock 接真实后端：`.env.local` 中设置 `VITE_USE_MOCK=false` 与 `VITE_API_BASE`，通过同源 API 使用真实会话 Cookie。
- Mock 内置 11 篇文章（9 篇已发布 `article-001..009`，2 篇草稿 `article-010/011`）、4 个分类、6 个标签，
  评论数量与 `commentCount` 一致。

## 5. 对公共文件与 C 模块的改动（PR 中逐项说明）

| 文件 | 改动 | 原因 |
| --- | --- | --- |
| `src/router/index.tsx` | `/admin` 包一层 `RequireAuthor`；`editor` 与 `editor/:id` 合并为 `editor/:id?` | 后台登录守卫；新建文章自动保存后地址变为 `:id` 时避免组件卸载丢表单 |
| `src/store/AppProviders.tsx` | 挂载 `AuthProvider`（替换 `TODO(B)` 占位） | 登录态全局共享 |
| `src/features/discovery/store/DiscoveryProvider.tsx` | 数据源改为 `servicesDiscoverySource` | C 的前台与分类标签管理页切到统一 Mock 数据 |
| `src/features/discovery/data/localDiscoverySource.ts`、`demoContent.ts` | 删除 | C 的 README 第 3 节规定的替换步骤 |

`src/types/*`、`src/layouts/*`、`src/styles/variables.css`、`package.json`、`AGENTS.md` 未改动。

## 6. 本地验证

```bash
npm run typecheck
npm run lint
npm run build
```

手动检查：未登录访问 `/admin` → 跳登录页；用 `author` 登录 → 新建文章 → 等自动保存 →
预览 → 发布 → 前台首页/分类页可见 → 编辑更新 → 撤回 → 前台消失 → 删除。
