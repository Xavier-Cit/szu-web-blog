# 部署与验收

## 构建

使用 Node.js 24 或 Node.js 22.13 及以上的 22.x 版本。在仓库根目录执行：

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

部署产物为 `dist/`。当前前端以站点根路径为基线，将普通页面请求回退到
`index.html`，以支持直接访问和刷新 `/about`、`/articles/:id`、`/favorites` 和
`/login`。静态资源继续按实际文件提供。部署在 URL 子路径时，需要先对齐
Vite 的 `base`、路由的 `basename` 及托管侧回退路径。

## Mock 演示环境

构建时使用 `VITE_USE_MOCK=true`，将 `dist/` 发布到团队确认的静态 Web
托管。浏览器内各自产生演示数据，评论和点赞在原浏览器内保留，收藏按原
浏览器内的模拟账号隔离。此环境用来验证前端流程和发布后的路由。

团队后续自行设置托管，优先选择国内可用、支持 HTTPS 和 SPA 路由回退的环境。
使用云主机上的 Nginx 时，可按 [`deploy/nginx-mock.conf`](../deploy/nginx-mock.conf)
配置站点，替换 `root` 和域名并配置 HTTPS。使用静态托管服务时，上传
`dist/` 里面的内容，并将前端文档请求回退至 `/index.html`。首次验收从
`/about` 或 `/articles/article-001` 进入。

## 真实收藏环境

B 提供账号会话、预置的共享已发布文章和持久化数据库。按
[`server/favorites/`](../server/favorites/README.md) 执行迁移并挂载收藏
处理器，把浏览器请求的 `/api` 转发给真实 API。页面回退规则适用于前端
路径，`/api` 按后端自己的状态码和 JSON 响应。生产前端构建使用
`VITE_USE_MOCK=false VITE_API_BASE=/api npm run build`；真实 API 应覆盖
部署版本实际访问的所有接口，包括已发布文章、评论、点赞状态和账号收藏。
若 B 使用的博主 ID 与种子数据的 `user-author` 不同，在构建时设置
`VITE_BLOG_AUTHOR_ID` 为 B 的已发布文章中对应的 `authorId`。
发布前确认会话与反向代理的同源配置。

使用 Nginx 时，可按 [`deploy/nginx-real.conf`](../deploy/nginx-real.conf) 替换
静态目录、公开站点域名和 B 的服务地址。代理保留原始 `/api` 路径及后端的
状态码。收藏处理器的 `origin` 配置为浏览器实际访问的公开 HTTPS 站点，
后端登录 Cookie 的路径应覆盖 `/api`。若 HTTPS 在上层网关终止，需要由网关
和反向代理根据团队的信任边界传递公开协议。

## 验收命令

安装 Playwright 的 Chromium：`npx playwright install chromium`。本地完整
流程使用构建后的 Mock 预览：`npm run test:e2e`。

在等待真实 API 时，可用 `npm run test:contract` 检查真实 HTTP 模式下的登录
回跳和收藏请求。该命令在本机用同源会话夹具接入 SQLite 收藏路由，并复用
线上跨浏览器用例。夹具结果单独记录，B 的测试服务就绪后再跑正式验收。

线上只读检查使用 `PLAYWRIGHT_ONLINE_URL` 指向已发布站点根地址：

```sh
PLAYWRIGHT_ONLINE_URL=https://your-team-site.example npm run test:online
```

使用本项目的 Nginx Mock 示例时，可加 `BLOG_TEST_MOCK_HOST=1`，同时检查
缺失的静态资源以及 `/api`、`/api/…` 返回 404。

只读检查验证博主主页能列出已发布文章、预置文章深链能读取评论和点赞状态，
以及登录链接保留回跳参数。真实收藏写入检查需测试环境
和明确允许的预置文章。通过环境变量提供：

- `PLAYWRIGHT_ONLINE_URL`：测试站点根地址。
- `BLOG_TEST_WRITES=1`：启用真实收藏写入，由测试恢复账户原有收藏状态；缺少测试文章或账号时验收失败。
- `BLOG_TEST_ARTICLE_ID`：共享测试文章 ID。
- `BLOG_TEST_USERNAME`、`BLOG_TEST_PASSWORD`：两个浏览器共同使用的账号。
- `BLOG_SECOND_TEST_USERNAME`、`BLOG_SECOND_TEST_PASSWORD`：验证隔离的另一账号。

测试凭证通过执行环境提供。真实验收报告记录环境 URL、部署版本和测试结果。
仓库中的 PR 校验工作流执行本地测试流程，线上发布由托管方和仓库维护人确认。
