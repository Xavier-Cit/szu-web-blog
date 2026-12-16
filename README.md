# szu-web-blog

这是深圳大学《Web 编程》课程的期末项目。我们四人使用 React 19、TypeScript 和 Vite 6 开发一个个人博客。

目前已搭好前后台布局和路由，各页面仍为占位页。后续将用模拟数据和 `localStorage` 保存文章与互动记录，无需单独启动后端。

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
