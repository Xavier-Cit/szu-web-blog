# szu-web-blog

这是深圳大学《Web 编程》课程的期末项目。我们四人使用 React 19、TypeScript 和 Vite 6 开发一个个人博客。

A 已完成前后台布局、路由、首页分页列表、Markdown 阅读页和目录。B 的创作后台、Mock API 和请求层，以及 C 的分类、标签、归档、搜索和后台分类标签管理均已合入 `main`。项目默认使用模拟数据和 `localStorage`，无需单独启动后端。

登录演示账号：`author / 123456`（作者，可进后台）、`guest / 123456`（访客）。详见 [`src/features/editor/README.md`](src/features/editor/README.md)。

## 本地运行

安装 Node.js 20 或更高版本，在项目根目录执行以下命令。

```bash
npm ci
npm run dev
```

打开终端显示的地址，从 `/` 查看前台，从 `/admin` 进入后台。运行 `npm run build` 生成生产版本，再用 `npm run preview` 预览。

## 团队分工

| 成员 | 主要功能 | 工程分工 |
| --- | --- | --- |
| A | 文章列表与详情、Markdown 渲染与目录（TOC） | GitHub 仓库、项目初始化、路由与全局布局 |
| B | 登录、编辑器、草稿与发布管理 | 数据结构设计、API 接口文档、Mock API 与请求层 |
| C | 分类、标签、归档、搜索及后台分类标签管理 | 公共组件、样式变量与 ESLint/Prettier |
| D | 个人主页、评论、回复、点赞与收藏 | 测试框架、自动化测试示范与部署 |

[协作指南](docs/collaboration.md) · [接口约定](docs/api-contract.md) · [AI 助手指南](AGENTS.md)
