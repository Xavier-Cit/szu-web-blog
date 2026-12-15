## 改动摘要

<!-- 一句话说明本次做了什么；一个 PR 尽量只做一件事 -->

## 关联模块与分支

- 成员：<!-- A / B / C / D -->
- 源分支：`feature/<!-- 分支名 -->`
- 目标分支：`main`
- 关联模块：<!-- reading / editor / discovery / interaction / 工程与契约 -->

## 修改范围

- [ ] 仅本人独占目录（见 [`AGENTS.md`](../AGENTS.md) 第 3.1 节）
- [ ] 涉及公共受保护文件（见 [`AGENTS.md`](../AGENTS.md) 第 3.2 节）

<!-- 若勾选了「涉及公共受保护文件」，请逐项列出并在群里同步、请负责人交叉审查：
     公共文件：src/types/* | src/router/index.tsx | src/layouts/* |
               src/store/AppProviders.tsx | src/styles/variables.css |
               package.json | AGENTS.md
     改了哪些：... 为什么改：... 是否已同步全员：... -->

- [ ] 改动了 `src/types/`（若是，确认已同步更新 `docs/api-contract.md` 并通知全员）

## 本地验证（请贴真实命令输出，禁止编造）

- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] 页面路由与刷新检查（列出检查过的路由：如 `/`、`/articles/demo-1`、`/admin/articles`；刷新后不白屏、控制台无报错）
- [ ] （C 接入后）`npm run lint`
- [ ] （D 接入后）`npm test`

<!-- 将上面命令的关键输出粘贴在下方：
```
（此处粘贴真实终端输出）
```
-->

## 自查记录

- [ ] 未修改他人独占目录
- [ ] 未在 `main` 上直接提交
- [ ] 无 `as any` / `@ts-ignore` / `@ts-expect-error` / `eslint-disable`
- [ ] 无真实姓名、学号、个人邮箱、Token / 密钥等隐私信息
- [ ] Commit 信息符合 `feat|fix|docs|style|refactor|test|chore(<scope>): ...`
- [ ] 无 `node_modules/`、`dist/`、`*.tsbuildinfo` 等生成物

## AI 协作留痕（ACU 候选记录，四要素齐全）

1. **任务与情境**：<!-- 要解决什么问题、处于什么背景 -->
2. **AI 参与**：<!-- AI 做了哪些工作（搜索 / 写代码 / 排查 / 起草文档等） -->
3. **个人判断及依据**：<!-- 在 AI 给出的选项中本人选了哪个、为什么（须为真实判断，禁止虚构） -->
4. **结果与验证**：<!-- 最终结果 + 上面真实命令输出的结论 -->

<!-- 涉及技术 / 交互决策时，确认此前已给出 2–3 个选项及利弊由同学拍板，并在第 3 点记录理由。 -->
