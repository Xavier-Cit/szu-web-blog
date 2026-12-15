# AGENTS.md — 多人 / 多 Agent 统一执行规范

> 适用对象：成员 A / B / C / D 各自把本仓库交给自己的 AI Agent 时的**总纲**。
> 用法：把本仓库链接发给你的 Agent，说一句「我是成员 X，按 AGENTS.md 协作」即可。
> Agent 必须先完整读完本文件，再动代码。本文件由 A 维护，属于公共受保护文件，禁止私自修改。

---

## 1. 项目一句话速览与技术栈铁律

**一句话速览**：深圳大学《Web 编程》期末大作业——4 人协作的**个人博客**前端单页应用（前台文章阅读 + 后台写作管理），数据层以 `src/mocks/` + `localStorage` 模拟，不接真实后端。

### 技术栈铁律（与 `package.json` 完全一致）

| 项 | 选型 | 备注 |
| --- | --- | --- |
| 框架 | React 19 (`react`, `react-dom` ^19.0.0) | 函数组件 + Hooks |
| 语言 | TypeScript ~5.7.2 | 严格类型，`src/types/` 为唯一契约源 |
| 构建 | Vite 6 (`vite` ^6.0.0) | `@vitejs/plugin-react` ^4.3.4 |
| 路由 | React Router v6 (`react-router-dom` ^6.28.0) | 唯一路由实现见 `src/router/index.tsx` |
| 状态 | React Context + Hooks | 全局 Provider 统一在 `src/store/AppProviders.tsx` 组合 |
| 样式 | CSS Variables + CSS Modules | 全局变量在 `src/styles/variables.css`；模块后缀 `.module.css` |
| 包管理 | npm + `package-lock.json` | 锁文件必须提交，禁止混用 yarn / pnpm |
| 运行时 | Node.js >= 20 LTS（engines `>=20.0.0`） | 与 `package.json` 一致 |

**禁止事项（违反即视为越界，PR 会被要求回退）：**

- 禁止私自更换框架、路由库或构建工具（如改用 Vue / Angular / Next.js / wouter / TanStack Router）。
- 禁止引入 Redux / Zustand 等重型状态库，禁止 Tailwind / Ant Design / MUI 等 UI 框架或组件库——会架空队友分工并造成过度工程化。
- 禁止新增重型依赖；确需新增，先在群里同步并经全员同意，由 A 统一写入 `package.json`。
- 禁止用 CDN `<script>`、全局样式覆盖等绕过 CSS Modules 约定。

---

## 2. Agent 开工前 4 步自举协议（Bootstrap Protocol）

Agent 收到「我是成员 X，按 AGENTS.md 协作」后，**按顺序执行，缺一不可**：

**Step 1 — 确认身份与任务**
复述并确认：当前协助的成员是 A / B / C / D 中的哪一位、本次具体任务是什么、目标分支是否为该成员负责的 `feature/*`。身份或任务不明确时先向同学提问，不要猜测。

**Step 2 — 必读文件清单 + 仓库现状**
逐项读完再动手：
- `README.md`（项目全貌与协作入口）
- `src/types/`（尤其 `src/types/index.ts`  barrel 出口，以及 `article.ts` / `taxonomy.ts` / `user.ts` / `comment.ts` / `api.ts`）
- `docs/api-contract.md`（跨模块数据结构与接口约定）
- `docs/collaboration.md`（分支、Commit、冲突与通知机制）

并执行两条只读命令检查工作区：`git status`、`git branch --show-current`。若工作区有他人未提交改动，停止并报告，不要覆盖。

**Step 3 — 分支纪律**
**禁止在 `main` 上直接开发或提交。** 按约定切到本人功能分支后再写代码：A 用 `feature/project-setup` / `feature/article-reading`，B 用 `feature/article-editor`，C 用 `feature/discovery`，D 用 `feature/interaction`。切分支前先同步 `main`（见 `docs/collaboration.md`）。

**Step 4 — 决策留痕（ACU）**
遇到有意义的技术或交互决策（数据结构、交互方式、状态管理边界、取舍方案等），**先给出 2–3 个选项及各自利弊，让同学拍板**，再把「结论 + 理由」记录进 PR 的 ACU 候选记录。严禁 Agent 代替同学虚构判断、伪造理由或编造「已确认」。

---

## 3. 四人文件所有权与写边界矩阵（严禁越界）

### 3.1 独占可写目录

| 成员 | 独占可写目录 | 业务模块 / 页面（对应 `src/router/index.tsx`） | 跨模块 / 工程职责 |
| --- | --- | --- | --- |
| **A** | `src/features/reading/`、`src/store/readingStore.tsx` | 前台阅读：`/` 首页、`/articles/:id` 文章详情 | 基础工程与契约搭建；路由 / 布局骨架；维护 `src/types/` 契约（公共受保护，改动需同步全员） |
| **B** | `src/features/editor/`、`src/services/`、`src/mocks/` | 写作后台：`/login`、`/admin/articles`、`/admin/editor`、`/admin/editor/:id` | 统一请求层封装；Mock API 与 `localStorage` 持久化；`AuthProvider`（登录态与角色，挂载于 `src/store/AppProviders.tsx`） |
| **C** | `src/features/discovery/`、`src/components/` | 发现模块：`/categories`、`/tags`、`/archives`、`/search` | 公共基础组件（Modal / Toast / Empty / Loading）；`DiscoveryProvider`；接入 ESLint（`npm run lint` 后续由 C 添加） |
| **D** | `src/features/interaction/`、`tests/` | 互动模块：`/about` 关于页（评论 / 点赞 / 收藏后续在此扩展） | 测试框架搭建与示范用例（`npm test` 后续由 D 添加）；`InteractionProvider`（评论 / 点赞 / 收藏） |

> 规则：只写本人独占目录。需要他人目录里的改动时，**提需求给对方或发 PR 请求协助**，不要直接改。
> `src/utils/` 为四人共享纯函数目录，新增前先在群里同步，避免签名冲突。

### 3.2 公共受保护文件（非负责人严禁未经同步直接修改）

- `src/types/*`（负责人 A）
- `src/router/index.tsx`（负责人 A）
- `src/layouts/*`（负责人 A）
- `src/store/AppProviders.tsx`（负责人 A）
- `src/styles/variables.css`（初始 A / 后续 C 维护）
- `package.json`（负责人 A）
- `AGENTS.md`（负责人 A）

**修改流程**：确需修改上述文件时，必须①先在群里同步动机与方案 → ②在 PR 中**单独说明**改了哪些公共文件及原因 → ③必要时请负责人交叉审查。改动 `src/types/` 还必须同步更新 `docs/api-contract.md`（见 `docs/collaboration.md`）。任何绕过同步的直接修改都视为越界。

---

## 4. TypeScript 契约与代码质量红线

- **数据结构以 `src/types/` 为唯一事实来源**，业务代码统一从 barrel `src/types` 导入，禁止在页面里重复定义或手写同构接口。
- 严禁使用 `as any`、`@ts-ignore`、`@ts-expect-error`、`eslint-disable` 等绕过类型 / 规范检查的写法。遇到类型问题应修类型本身或在群里讨论，不得强行压制报错。
- 严禁向公开仓库写入真实姓名、学号、个人邮箱、Token / 密钥等隐私信息；示例数据一律用匿名占位（`guest`、`demo` 等）。
- 严禁编造测试结果、构建结果或「已通过」结论。**所有结论必须附真实命令输出**（见第 5 节）。
- 严禁提交 `node_modules/`、`dist/`、`*.tsbuildinfo` 等生成物。

---

## 5. 标准验证与 PR 交付清单（Definition of Done）

**提交前必跑（缺任一即不算完成）：**

```bash
npm run typecheck   # tsc --noEmit
npm run build       # tsc -b && vite build
```

- 后续 C 接入 ESLint 后追加 `npm run lint`；D 接入测试后追加 `npm test`。当前 `package.json` 尚无这两个脚本，不要假装有。
- 至少手动检查一次：相关页面路由可访问、刷新后不白屏、控制台无报错。

**提 PR 要求：**

- 使用 `.github/pull_request_template.md`，逐项填写，不得删减自查项。
- 保留**自查记录**与**真实 ACU 候选记录**，四要素齐全：①任务与情境 ②AI 参与 ③个人判断及依据 ④结果与验证（附真实命令输出）。
- PR 描述中注明是否改动公共文件；若改动，逐项说明并 @ 负责人审查。

---

## 6. 当前阶段进度速览

- **第一阶段（基础工程与契约）已完成**：工程骨架、React 19 + TS + Vite 6 配置、React Router v6 路由表（`src/router/index.tsx`）、前台 / 后台双布局（`src/layouts/`）、`src/types/` 全套数据契约、`src/store/AppProviders.tsx` 与各成员 Provider 挂点占位、各页面占位页均已就位，类型检查与构建通过。
- **B / C / D 可立即并行启动**，各自在自己的功能分支上基于现有目录与 `src/types/` 开发，互不阻塞：
  - B → `feature/article-editor`（编辑发布 + 请求层 + Mock/持久化 + 鉴权）
  - C → `feature/discovery`（发现模块 + 公共组件 + ESLint）
  - D → `feature/interaction`（互动模块 + 测试框架）
- 本阶段所有页面为占位展示，**非真实站点**；数据契约稳定后再填充实现，避免返工。
