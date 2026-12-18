# szu-web-blog

这是深圳大学《Web 编程》课程的期末项目。我们四人使用 React 19、TypeScript 和 Vite 6 开发一个个人博客。

首页提供文章分页列表，文章详情支持 Markdown 阅读和目录。创作后台包含登录、编辑和发布管理，前台可按分类、标签和归档浏览，也可搜索文章。

本地默认使用 Mock API 和 `localStorage`。公开主页在 `/about`，从这里可进入已发布文章，体验评论、回复、访客点赞，以及登录后收藏。登录后可从导航进入「我的收藏」（`/favorites`）查看文章和取消收藏。`/admin` 提供作者后台。真实跨设备收藏需要接入共享会话和文章数据库。

登录演示账号：`author / 123456`（作者，可进后台）、`guest / 123456`（访客）。详见 [`src/features/editor/README.md`](src/features/editor/README.md)。

## 本地运行

使用 Node.js 24，或 Node.js 22.13 及以上的 22.x 版本，在项目根目录执行以下命令。

```bash
npm ci
npm run dev
```

打开终端显示的地址，从 `/about` 或 `/articles/article-001` 进入互动演示。运行 `npm run build` 生成生产版本，再用 `npm run preview` 预览。

运行 `npm test` 执行单元、组件和 SQLite 集成测试，运行 `npm run test:e2e` 验证生产构建下的浏览器流程。首次运行浏览器测试需要安装 Chromium，详见[测试说明](tests/README.md)与[部署说明](docs/deployment.md)。

## 团队分工

| 成员 | 主要功能 | 工程分工 |
| --- | --- | --- |
| A | 文章列表与详情、Markdown 渲染与目录（TOC） | GitHub 仓库、项目初始化、路由与全局布局 |
| B | 登录、编辑器、草稿与发布管理 | 数据结构设计、API 接口文档、Mock API 与请求层 |
| C | 分类、标签、归档、搜索及后台分类标签管理 | 公共组件、样式变量与 ESLint/Prettier |
| D | 个人主页、评论、回复、点赞与收藏 | 测试框架、自动化测试示范与部署 |

[协作指南](docs/collaboration.md) · [接口约定](docs/api-contract.md) · [AI 助手指南](AGENTS.md)
