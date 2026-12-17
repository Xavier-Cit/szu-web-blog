# AI 助手指南

## 1. 开始工作

先看当前分支、`git status` 和任务相关代码，保留已有改动。任务明确时直接推进，遇到影响实现的歧义再询问。

## 2. 开发约定

沿用项目现有的 React、TypeScript、React Router、Context 和 CSS Modules 写法，使用 npm 管理依赖。共享类型以 [src/types](src/types/) 为准，接口变更同步更新[接口约定](docs/api-contract.md)。

## 3. 协作范围

### 3.1 模块分工

[README](README.md#团队分工) 列出各成员的主要工作。`src/features/` 下的 `reading`、`editor`、`discovery`、`interaction` 分别对应 A、B、C、D。B 负责共享数据结构、API 接口文档、请求层和 Mock API。C 维护公共组件、样式变量和 ESLint/Prettier 配置。D 负责测试框架、自动化测试示范和部署。每个人都可以在 `tests/` 补充自己模块的测试。

### 3.2 共享文件

路由、布局、共享类型、`AppProviders.tsx`、`variables.css`、`package.json` 和本指南由团队共同使用。改动会影响其他模块时，先和相关同学沟通，在 PR 中说明影响。

## 4. 提交与验证

在功能分支开发，通过 PR 合入 `main`。提交前运行 `npm run typecheck` 和 `npm run build`，页面改动再检查相关交互和刷新效果。

如实说明验证结果和未检查项。记录 AI 协作时，只写实际发生的讨论与决定。提交内容中不要包含个人信息或密钥。
