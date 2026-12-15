# szu-web-blog

> [!IMPORTANT]
> **使用 AI Agent 协作前，请先阅读 [`AGENTS.md`](./AGENTS.md)** —— 那是多人 / 多 Agent 统一执行规范（身份确认、写边界、验证与 PR 交付清单）。
> 数据契约请以 [`docs/api-contract.md`](./docs/api-contract.md) 与 `src/types/` 为准，协作流程见 [`docs/collaboration.md`](./docs/collaboration.md)。

## 1. 项目简介

个人博客 —— **深圳大学《Web 编程》期末大作业**（4 人协作）。

前台提供文章阅读、分类 / 标签 / 归档 / 搜索、关于页；后台提供登录鉴权与文章写作管理。当前为**第一阶段基础工程**：路由与布局骨架、统一数据契约、各模块占位页均已就位，数据层后续以 `src/mocks/` + `localStorage` 模拟（**不接真实后端、非真实站点**）。

## 2. 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | React 19 |
| 语言 | TypeScript |
| 构建 | Vite 6 |
| 路由 | React Router v6 |
| 状态 | React Context + Hooks |
| 样式 | CSS Variables + CSS Modules |
| 包管理 | npm（含 `package-lock.json`） |
| 运行时 | Node.js >= 20 LTS |

## 3. 团队四人分工

| 成员 | 业务模块（页面） | 跨模块 / 工程任务 |
| --- | --- | --- |
| **A** | 前台阅读：首页 `/`、文章详情 `/articles/:id` | 基础工程与契约搭建；路由 / 布局骨架；维护 `src/types/` 等公共受保护文件 |
| **B** | 写作后台：`/login`、`/admin/articles`、`/admin/editor`、`/admin/editor/:id` | 统一请求层（`src/services/`）、Mock 数据与 `localStorage` 持久化（`src/mocks/`）、登录鉴权 `AuthProvider` |
| **C** | 发现模块：`/categories`、`/tags`、`/archives`、`/search` | 公共基础组件（`src/components/`）、`DiscoveryProvider`、接入 ESLint |
| **D** | 互动模块：`/about`（评论 / 点赞 / 收藏后续扩展） | 测试框架（`tests/`）、接入 `npm test`、`InteractionProvider` |

> 每人只在自己的独占目录内开发；公共受保护文件改动须先在群里同步并在 PR 中单独说明，详见 [`AGENTS.md`](./AGENTS.md) 第 3 节。

## 4. 环境要求

- **Node.js >= 20 LTS**（`package.json` 中 `engines.node` 为 `>=20.0.0`）
- **npm**（随 Node 安装，使用仓库自带的 `package-lock.json` 装依赖）
- 建议用 Git 克隆仓库；无需配置后端或数据库。

## 5. 克隆与安装

```bash
git clone <仓库地址> szu-web-blog
cd szu-web-blog
npm install
```

> `<仓库地址>` 替换为群里提供的实际仓库链接。

## 6. 本地命令

```bash
npm run dev        # 启动开发服务器（Vite）
npm run typecheck  # 类型检查（tsc --noEmit）
npm run build      # 类型检查 + 生产构建（tsc -b && vite build）
npm run preview    # 本地预览生产构建产物
```

提交前必须跑 `npm run typecheck` 与 `npm run build`；C 接入 ESLint 后追加 `npm run lint`，D 接入测试后追加 `npm test`。

## 7. 目录结构（标注负责人）

```text
szu-web-blog/
├── AGENTS.md                      # A · 多 Agent 协作总纲（公共受保护）
├── README.md                      # A · 本文档
├── package.json                   # A · 依赖与脚本（公共受保护）
├── package-lock.json              # npm 锁文件，必须提交
├── index.html / vite.config.ts / tsconfig*.json
├── docs/                          # A · 协作与契约文档
│   ├── collaboration.md           #   分支、Commit、冲突与通知机制
│   └── api-contract.md            #   跨模块数据结构与接口约定
├── .github/
│   └── pull_request_template.md   # A · PR 模板（含 ACU 留痕）
├── src/
│   ├── main.tsx / App.tsx         # A · 应用入口与根组件
│   ├── router/index.tsx           # A · 路由表（公共受保护）
│   ├── layouts/                   # A · PublicLayout / AdminLayout / NotFoundPage（公共受保护）
│   ├── styles/                    # A · variables.css（公共受保护）/ global.css
│   ├── types/                     # A · 数据契约唯一事实来源（公共受保护）
│   │   ├── index.ts               #   barrel 出口：业务代码统一从 'src/types' 导入
│   │   ├── article.ts / taxonomy.ts / user.ts / comment.ts / api.ts
│   ├── store/
│   │   ├── AppProviders.tsx       # A · Provider 统一挂载点（公共受保护）
│   │   ├── readingStore.tsx       # A · 阅读异步态
│   │   └── README.md
│   ├── features/
│   │   ├── reading/               # A · 首页 / 文章详情
│   │   ├── editor/                # B · 登录 / 后台列表 / 编辑器
│   │   ├── discovery/             # C · 分类 / 标签 / 归档 / 搜索
│   │   └── interaction/           # D · 关于 / 评论 / 点赞 / 收藏
│   ├── components/                # C · 公共基础组件（Modal / Toast / Empty / Loading）
│   ├── services/                  # B · 统一请求层
│   ├── mocks/                     # B · Mock 数据与 localStorage 持久化
│   ├── utils/                     # 四人共享纯函数（改前群里同步）
│   └── vite-env.d.ts
└── tests/                         # D · 测试框架与示范用例
```

## 8. 路由规划

对应 `src/router/index.tsx`（两层布局：`PublicLayout` 前台、`AdminLayout` 后台）：

| 路径 | 页面 | 布局 | 负责人 |
| --- | --- | --- | --- |
| `/` | 首页（文章列表） | PublicLayout | A |
| `/articles/:id` | 文章详情 | PublicLayout | A |
| `/categories` | 分类 | PublicLayout | C |
| `/tags` | 标签 | PublicLayout | C |
| `/archives` | 归档 | PublicLayout | C |
| `/search` | 搜索 | PublicLayout | C |
| `/about` | 关于 | PublicLayout | D |
| `/login` | 登录 | PublicLayout | B |
| `/admin` | 重定向到 `/admin/articles` | AdminLayout | A |
| `/admin/articles` | 后台文章列表 | AdminLayout | B |
| `/admin/editor` | 新建文章 | AdminLayout | B |
| `/admin/editor/:id` | 编辑文章 | AdminLayout | B |
| `*` | 404 页面 | NotFoundPage | A |

## 9. Git 协作流程（简明版）

1. 在本人 `feature/*` 分支上同步 `main`（`git fetch origin && git rebase origin/main`）。
2. 只写本人独占目录，开发后跑 `npm run typecheck && npm run build`。
3. Commit（`<type>(<scope>): <描述>`）→ Push → 向 `main` 提 PR。
4. 用 `.github/pull_request_template.md` 填自查与 ACU 留痕；涉及公共文件须交叉审查。
5. 审查通过后合并到 `main`，禁止强推 `main`。

完整规则见 [`docs/collaboration.md`](./docs/collaboration.md)；数据结构与接口约定见 [`docs/api-contract.md`](./docs/api-contract.md)。

## 10. 快速上手检查清单（给新成员 / AI Agent）

- [ ] 已读 [`AGENTS.md`](./AGENTS.md) 并确认自己是 A / B / C / D 中的哪一位
- [ ] 已读 [`docs/api-contract.md`](./docs/api-contract.md) 与 `src/types/`
- [ ] 已切到本人 `feature/*` 分支，**未在 `main` 上开发**
- [ ] `npm install` 成功，`npm run dev` 能看到占位页
- [ ] 修改内容仅限本人独占目录（公共文件改动已同步）
