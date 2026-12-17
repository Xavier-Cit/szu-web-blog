# 团队协作规范（docs/collaboration.md）

> 本文件是 4 人协作的流程约定，AI Agent 协助前请连同 [`AGENTS.md`](../AGENTS.md) 一起阅读。
> 所有成员必须遵守；有分歧先在群里同步，再更新本文件。

---

## 1. 分支模型

长期分支只有一个：`main`（始终可构建、可运行，受保护，禁止直接 push）。

每人各有一个功能分支，按模块划分，**一人一支、互不覆盖**：

| 分支 | 负责人 | 覆盖范围 |
| --- | --- | --- |
| `main` | A 维护 | 受保护，只接收 PR 合并 |
| `feature/project-setup` | A | 基础工程、契约、路由与布局骨架（第一阶段已完成） |
| `feature/article-reading` | A | 前台阅读：首页、文章详情 |
| `feature/article-editor` | B | 登录、编辑器、草稿与发布管理、数据结构设计、API 接口文档、Mock API 与请求层（已完成，待合入） |
| `feature/discovery` | C | 分类、标签、归档、搜索、后台分类标签管理、公共组件、样式变量与 ESLint/Prettier（已合入） |
| `feature/interaction` | D | 个人主页、评论、回复、点赞、收藏、测试框架、自动化测试示范与部署（待开发） |

> 命名约定：`feature/<模块名>`。新增分支先在群里同步名称，避免重名。

---

## 2. 完整开发流

严格按以下顺序，每一步都不可跳过：

1. **同步 main**：在本人分支上执行
   ```bash
   git fetch origin
   git rebase origin/main     # 或 git merge origin/main，见第 5 节
   ```
2. **切分支**：确认当前在本人 `feature/*` 分支
   ```bash
   git checkout feature/<你的分支>   # 或 git switch
   ```
3. **独立开发**：只写本人独占目录；遵守 `src/types/` 契约与 `AGENTS.md` 红线。
4. **本地验证**：
   ```bash
   npm run typecheck
   npm run build
   ```
   （C 接入 ESLint 后加 `npm run lint`；D 接入测试后加 `npm test`）并手动检查相关页面路由与刷新。
5. **Commit & Push**：
   ```bash
   git add -A
   git commit -m "feat(reading): 完成文章列表渲染"
   git push origin feature/<你的分支>
   ```
6. **提 PR**：目标分支选 `main`，使用 `.github/pull_request_template.md`，填全自查与 ACU 留痕。
7. **自查 / 关键公共代码交叉审查**：本人先自查；凡涉及公共受保护文件（`src/types/*`、`src/router/index.tsx`、`src/layouts/*`、`src/store/AppProviders.tsx`、`src/styles/variables.css`、`package.json`、`AGENTS.md`），必须请负责人或其他成员交叉审查。
8. **合并至 main**：审查通过、CI/本地验证无误后合并。**由提交者本人合并自己的 PR**，合并后删除远端功能分支（如需继续开发再重建）。

---

## 3. 轻量 Commit 规范

格式：`<type>(<scope 可选>): <简短描述>`

| type | 用途 |
| --- | --- |
| `feat` | 新功能 |
| `fix` | 修复 bug |
| `docs` | 文档变更 |
| `style` | 纯样式 / 格式调整（不改逻辑） |
| `refactor` | 重构（行为不变） |
| `test` | 测试相关 |
| `chore` | 构建 / 配置 / 依赖等杂项 |

规则：

- 描述用中文、简短祈使句，一句话说清「做了什么」。
- scope 用模块名，例如：`feat(reading): ...`、`fix(editor): ...`、`docs(api): ...`、`chore(deps): ...`。
- 一个 Commit 只做一件事；避免「顺手改了别处」混入。

---

## 4. 公共文件修改规则

公共受保护文件清单见 [`AGENTS.md`](../AGENTS.md) 第 3.2 节。统一规则：

1. **能不改就不改**：优先在自己的模块内解决。
2. **必须先同步**：在改动前于群里说明动机与方案，得到回应后再动手。
3. **PR 单独说明**：在 PR 中逐项列出改动的公共文件及原因，并请负责人交叉审查。
4. **接口变更额外步骤**：改 `src/types/` 必须同时更新 [`api-contract.md`](./api-contract.md)，并通知全员「哪个类型变了、怎么迁移」，避免他人代码突然类型报错。
5. **禁止强推 main**：任何情况下都不要对 `main` 使用 `git push --force`。

---

## 5. Git 冲突处理步骤

当 `git fetch` 后发现本地分支落后、`rebase` / `merge` 产生冲突时：

1. 先看冲突范围：
   ```bash
   git status
   ```
2. 逐个打开标有 `<<<<<<< / ======= / >>>>>>>` 的文件，**和对方沟通**后再决定保留哪一侧，不要自行丢弃他人代码。
3. 解决后标记并继续：
   - rebase 场景：`git add <文件>` 然后 `git rebase --continue`
   - merge 场景：`git add <文件>` 然后 `git commit`
4. 若冲突难以判断，用 `git rebase --abort`（或 `git merge --abort`）回退到干净状态，重新在群里对齐后再来。
5. 解决完**重新跑一遍验证**（`npm run typecheck` / `npm run build`）再推送。

**原则**：优先 `git fetch origin && git rebase origin/main` 保持线性历史；不确定时用 `merge`。

> 切忌强推 `main`。若自己的功能分支已被他人合并而有偏差，宁可重建分支也不要强推覆盖。

---

## 6. 模块接口变更通知机制

`src/types/` 是全项目契约的唯一事实来源，任何结构变更都会影响多人。约定：

1. **改前同步**：动 `src/types/*` 前先在群里发出变更提案（新增 / 删字段 / 改类型），说明影响范围。
2. **在 PR 中记录变更**：A 已搭建初始共享类型，后续数据结构与接口文档由 B 维护。任何成员修改共享类型时，都要在 PR 中说明变更点。
3. **同步更新文档**：同一次提交里更新 [`api-contract.md`](./api-contract.md) 对应条目，保持文字契约与代码一致。
4. **通知全员**：合并后立即在群里发一条简讯——「改了什么类型、谁需要跟进适配」。
5. **从 barrel 导入**：业务代码统一从 `src/types` 导入（见 `src/types/index.ts`），禁止各自复制接口定义；这样契约变更只需改一处即可被 TypeScript 全量检出。
