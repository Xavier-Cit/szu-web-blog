# szu-web-blog

这是深圳大学《Web 编程》课程的期末项目。我们四人使用 React 19、TypeScript 和 Vite 6 开发一个个人博客。

目前已搭好前后台布局和路由，各页面仍为占位页。后续将用模拟数据和 `localStorage` 保存文章与互动记录，无需单独启动后端。

## 提交改动前，记得开 PR

功能、修复或文档改好后，请把改动推到自己的功能分支，再到 GitHub 开一个 **Pull Request（PR）**，目标分支选 `main`。团队通过 PR 合并改动，请勿直接推送到 `main`。

1. 提交前运行 `npm run typecheck` 和 `npm run build`。如果改了页面，再检查相关路由、交互和刷新效果。
2. 用 [PR 模板](.github/pull_request_template.md) 写清改了什么、怎么验证、有哪些项目还没检查。
3. 涉及公共文件时，在 PR 里说明影响并请负责人或队友交叉审查。需要的审查和检查通过后，由提交者合并。

[查看完整协作流程](docs/collaboration.md)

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
| A | 文章列表与详情、Markdown 阅读 | 路由、布局、共享类型与状态管理 |
| B | 登录、文章编辑与发布 | 请求层、模拟数据与本地存储 |
| C | 分类、标签、归档与搜索 | 公共组件、样式变量与代码检查 |
| D | 关于页、评论、点赞与收藏 | 测试框架与部署 |

[协作指南](docs/collaboration.md) · [接口约定](docs/api-contract.md) · [AI 助手指南](AGENTS.md)
