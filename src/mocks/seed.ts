import type { Article, Category, Comment, Tag } from '../types'
import type { DbShape, DbUser } from './schema'

/**
 * 种子数据：与发现模块原 demoContent 的文章 / 分类 / 标签 id 保持一致，
 * 这样 C 的页面切到统一服务层后，原有链接与筛选参数不受影响。
 * 数据中不使用真实姓名、学号、邮箱，作者统一为 user-author。
 */

const AUTHOR_ID = 'user-author'

const users: DbUser[] = [
  {
    id: AUTHOR_ID,
    username: 'author',
    password: '123456',
    displayName: '博主',
    role: 'author',
    bio: '记录前端学习与项目实践的博客作者。',
  },
  {
    id: 'user-guest',
    username: 'guest',
    password: '123456',
    displayName: '访客',
    role: 'guest',
    bio: '只读前台内容，可评论、点赞与收藏。',
  },
]

const categories: Category[] = [
  {
    id: 'cat-frontend',
    name: '前端工程',
    slug: 'frontend',
    description: 'React、TypeScript 与构建工具相关的实践记录',
    articleCount: 0,
    createdAt: '2026-09-02T09:00:00.000Z',
  },
  {
    id: 'cat-learning',
    name: '学习方法',
    slug: 'learning',
    description: '拆解问题、复盘与复盘之后再行动',
    articleCount: 0,
    createdAt: '2026-09-06T09:00:00.000Z',
  },
  {
    id: 'cat-tooling',
    name: '工具与效率',
    slug: 'tooling',
    description: '编辑器、Git 与日常开发提效的小工具',
    articleCount: 0,
    createdAt: '2026-10-11T09:00:00.000Z',
  },
  {
    id: 'cat-essay',
    name: '随笔',
    slug: 'essay',
    description: '课程之外的一些想法与记录',
    articleCount: 0,
    createdAt: '2026-11-03T09:00:00.000Z',
  },
]

const tags: Tag[] = [
  {
    id: 'tag-react',
    name: 'React',
    slug: 'react',
    articleCount: 0,
    createdAt: '2026-09-02T09:10:00.000Z',
  },
  {
    id: 'tag-ts',
    name: 'TypeScript',
    slug: 'typescript',
    articleCount: 0,
    createdAt: '2026-09-02T09:11:00.000Z',
  },
  {
    id: 'tag-css',
    name: 'CSS',
    slug: 'css',
    articleCount: 0,
    createdAt: '2026-09-18T09:10:00.000Z',
  },
  {
    id: 'tag-build',
    name: '构建工具',
    slug: 'build',
    articleCount: 0,
    createdAt: '2026-10-12T09:10:00.000Z',
  },
  {
    id: 'tag-retro',
    name: '复盘',
    slug: 'retro',
    articleCount: 0,
    createdAt: '2026-09-06T09:12:00.000Z',
  },
  {
    id: 'tag-git',
    name: 'Git',
    slug: 'git',
    articleCount: 0,
    createdAt: '2026-10-20T09:12:00.000Z',
  },
]

interface PublishedSeed {
  id: string
  title: string
  summary: string
  content: string
  categoryId: string
  tagIds: string[]
  publishedAt: string
  viewCount: number
  likeCount: number
  commentCount: number
}

const publishedSeeds: PublishedSeed[] = [
  {
    id: 'article-001',
    title: '用 React 19 重构一个博客首页：先定契约再写页面',
    summary:
      '把数据结构先写成 TypeScript 接口，页面就能并行开发。这篇记录我们组怎么用类型契约避免返工。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-react', 'tag-ts'],
    publishedAt: '2026-12-08T02:30:00.000Z',
    viewCount: 126,
    likeCount: 18,
    commentCount: 4,
    content: `# 先定契约，再写页面

四个人并行开发一个博客，最容易出的问题不是代码难写，而是**每个人对「文章」字段的理解不一样**：有人叫 \`cover\`，有人叫 \`coverUrl\`；有人把正文放在 \`body\`，有人放在 \`content\`。

## 我们踩过的坑

- 首页按 \`publishedAt\` 排序，后台却只更新了 \`updatedAt\`，新发布的文章排到了最后；
- 列表接口返回了完整正文，首屏体积翻了三倍；
- 草稿被前台列表带了出来，因为没有统一过滤 \`status\`。

## 解法：把类型当成小组的接口文档

1. 所有共享实体统一放在 \`src/types/\`，从 barrel 导入，禁止页面里重复定义；
2. 列表用 \`ArticleSummary\`（去掉 \`content\`），详情与编辑用 \`Article\`；
3. 接口统一返回 \`ApiResponse<T>\`，列表数据放进 \`PaginatedResult<T>\`；
4. 改动类型必须同步更新 \`docs/api-contract.md\`，并在群里说明迁移方式。

\`\`\`ts
interface Article {
  id: string
  title: string
  content: string
  status: 'draft' | 'published'
  publishedAt?: string
}
\`\`\`

契约稳定之后，前台的列表、后台的编辑器和 Mock 数据可以同时开工，最后联调只花了半小时。`,
  },
  {
    id: 'article-002',
    title: 'React Context 也能管好全局状态：三个真实取舍',
    summary: '不引入状态库的前提下，怎么划分 Provider 边界、避免整棵树重渲染。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-react'],
    publishedAt: '2026-11-29T07:10:00.000Z',
    viewCount: 98,
    likeCount: 12,
    commentCount: 3,
    content: `# Context 不是万能的，但用对了很省心

课程项目没有引入 Redux 或 Zustand，我们用原生 Context 管了四类状态：登录态、文章阅读态、发现模块的分类标签、以及全局轻提示。

## 三个取舍

- **按变化频率拆分 Provider**：登录态很少变，文章列表经常变，拆开之后改列表不会惊动整棵组件树；
- **写操作也放进 Provider**：分类 / 标签的增删改后需要同时刷新三份数据，把逻辑收在 Provider 里，页面只负责展示和提示；
- **单页临时状态不进全局**：表单输入、弹窗开关留在组件内的 \`useState\`。

## 一个小技巧

用 \`useMemo\` 包住 Provider 的 value，用 \`useCallback\` 稳定写函数，配合 \`useContext\` 就不会出现「一改就全量重渲染」的情况。

> 当状态开始跨三个以上页面共享，再考虑抽成全局 Store；否则局部状态更清晰。`,
  },
  {
    id: 'article-003',
    title: 'CSS 变量 + CSS Modules：不装 UI 库也能有设计系统',
    summary: '把颜色、间距、圆角收进变量文件，组件只引用语义变量，换主题只改一处。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-css'],
    publishedAt: '2026-11-15T03:00:00.000Z',
    viewCount: 210,
    likeCount: 26,
    commentCount: 6,
    content: `# 不装 UI 库，也能有统一的视觉语言

我们的项目没有使用组件库，但页面看起来并不凌乱，关键是两层约定：**语义化变量** + **CSS Modules**。

## 变量只写语义，不写具体值

\`\`\`css
:root {
  --color-primary: #165dff;
  --color-surface: #ffffff;
  --color-border: #e5e6eb;
  --space-md: 16px;
  --radius-md: 10px;
}
\`\`\`

组件里只允许写 \`var(--color-primary)\`，不允许出现 \`#165dff\`。这样调整主题色时只改变量文件。

## CSS Modules 解决命名冲突

四个人的页面并行开发，类名很容易撞车。\`.module.css\` 会给类名加上哈希，\`styles.card\` 在运行时就是唯一的。

## 复用公共组件

- \`Loading\` / \`Skeleton\` 负责加载态；
- \`Empty\` 负责「成功但没数据」；
- \`ErrorState\` 负责失败与重试；
- \`Modal\` 与 \`useToast\` 负责确认与反馈。

把交互状态也变成设计系统的一部分，页面写起来会快很多。`,
  },
  {
    id: 'article-004',
    title: 'Vite 构建慢？先看这五个常被忽略的配置',
    summary: '依赖预构建、按需引入、构建产物分析，按影响排序的排查顺序。',
    categoryId: 'cat-tooling',
    tagIds: ['tag-build'],
    publishedAt: '2026-10-27T11:40:00.000Z',
    viewCount: 176,
    likeCount: 21,
    commentCount: 2,
    content: `# 构建变慢时，按这个顺序排查

1. **先看依赖体积**：一个没按需引入的组件库，能让产物从 200KB 涨到 1MB；
2. **再看路由懒加载**：后台页面和前台页面没必要打进同一个首屏包；
3. **检查是否全量引入图标**：图标库是最常见的体积黑洞；
4. **确认没有把 Mock 数据打进生产包**：大段示例正文会让构建变慢；
5. **最后才是插件和压缩配置**：收益通常最小，也最容易过度优化。

## 一个实用的习惯

每次提交前本地跑一次 \`npm run build\`，把产物体积变化当成代码审查的一部分。体积突然变大，往往意味着引入了一个不该引入的依赖。

> 优化的第一步永远是测量，而不是凭感觉改配置。`,
  },
  {
    id: 'article-005',
    title: 'Git 分支策略：四个人两周怎么不打架',
    summary: '一人一分支、契约文件加锁、PR 必填自查项，附我们踩过的冲突案例。',
    categoryId: 'cat-tooling',
    tagIds: ['tag-git'],
    publishedAt: '2026-10-09T06:20:00.000Z',
    viewCount: 143,
    likeCount: 15,
    commentCount: 5,
    content: `# 四个人并行开发，分支怎么管

我们的约定很简单：**main 只接收 PR，每人一条功能分支，互不覆盖**。

## 规则

- 分支命名 \`feature/<模块名>\`：reading、article-editor、discovery、interaction；
- 开发前先同步 \`origin/main\`，再切回自己的分支；
- 只写自己模块的目录，公共文件（路由、共享类型、Provider、全局变量）改动要在群里先说；
- 提交信息用 \`feat|fix|docs|style|refactor|test|chore(<scope>): 描述\`；
- 合并前跑 \`npm run typecheck\` 与 \`npm run build\`。

## 踩过的坑

- 两个人都往 \`package.json\` 里加依赖，冲突时不要直接覆盖，先拉最新 main 再 \`npm install\` 重新生成锁文件；
- 公共类型改字段，必须同一次提交更新接口文档，否则别人拉下来直接编译报错；
- 冲突时不要慌着选「保留我的」，先看对方改了什么，不确定就先在群里问。

> 分支策略的目的不是限制谁，而是让合并这件事变得可预期。`,
  },
  {
    id: 'article-006',
    title: '复习不是重看一遍：我的四步复盘法',
    summary: '记录卡点、写清判断依据、补边界用例，最后才回看资料。',
    categoryId: 'cat-learning',
    tagIds: ['tag-retro'],
    publishedAt: '2026-09-21T01:15:00.000Z',
    viewCount: 305,
    likeCount: 41,
    commentCount: 9,
    content: `# 重看一遍，不等于学会

以前复习总是把资料再翻一遍，合上就忘。后来换成四步复盘，效率高了很多。

## 四步

1. **记录卡点**：做题或写代码时卡在哪里，用一句话写下来；
2. **写清判断依据**：当时为什么选这个方案，依据是什么；
3. **补边界用例**：如果条件变了，这个结论还成立吗；
4. **最后才回看资料**：只查和卡点相关的部分。

## 为什么有效

复盘强迫我把「大概懂了」变成「能讲清楚」。写不出来的地方，就是还没掌握的地方。

> 把每次踩坑都写成一篇短笔记，期末复习时这些笔记比教材更有用。`,
  },
  {
    id: 'article-007',
    title: '把一个需求拆到能动手：任务粒度控制的经验',
    summary: '任务超过两小时就再拆一层，拆到「一句话说清完成标准」为止。',
    categoryId: 'cat-learning',
    tagIds: ['tag-retro'],
    publishedAt: '2026-09-08T08:45:00.000Z',
    viewCount: 187,
    likeCount: 23,
    commentCount: 3,
    content: `# 拆任务，是为了马上能动手

一个任务如果盯着看十分钟还不知道先改哪个文件，说明它还不够小。

## 我的拆法

- 每个任务控制在两小时内；
- 每个任务都能用一句话说清「完成标准」；
- 有依赖关系的任务先排出来，避免做到一半发现接口还没定；
- 把「需要确认」的事项单独列出来，先问再做。

## 例子

「做文章管理页」太大，拆成：

1. 定义文章列表接口的数据结构；
2. 实现 Mock 数据与查询函数；
3. 写列表页的加载 / 空 / 失败三态；
4. 加发布、撤回、删除操作与确认弹窗；
5. 手动走一遍从新建到发布的完整流程。

拆完之后，每一步都能独立验证，进度也可控。`,
  },
  {
    id: 'article-008',
    title: '课程之外：为什么我开始写技术博客',
    summary: '写作逼着我把「大概懂了」变成「能讲清楚」，这是最直接的收益。',
    categoryId: 'cat-essay',
    tagIds: [],
    publishedAt: '2026-12-01T10:05:00.000Z',
    viewCount: 64,
    likeCount: 9,
    commentCount: 1,
    content: `# 写下来，才算真的学会

开始写博客并不是为了给别人看，而是因为发现自己以为学会的东西，一写就卡壳。

## 三个变化

- **表达更清楚**：写文章需要先想清楚结构，再动笔；
- **查资料更主动**：遇到不确定的地方会去翻文档，而不是凭印象；
- **复盘更方便**：半年后回看，能清楚看到当时是怎么想的。

## 写什么

不需要等「有大东西可写」才开始。一次踩坑、一个配置、一次课堂作业，都值得记录下来。

> 博客是写给未来的自己看的。`,
  },
  {
    id: 'article-009',
    title: 'TypeScript 严格模式踩坑记录（持续更新）',
    summary: '索引访问、可选属性、泛型推断，三条最容易写错的规则。',
    categoryId: 'cat-frontend',
    tagIds: ['tag-ts'],
    publishedAt: '2026-12-12T04:00:00.000Z',
    viewCount: 41,
    likeCount: 5,
    commentCount: 0,
    content: `# 严格模式下的三条常见规则

## 1. 可选属性不是「可能是 undefined」

\`\`\`ts
interface Article {
  publishedAt?: string
}
\`\`\`

读取 \`publishedAt\` 时要先判断，或者用 \`??\` 提供默认值。直接调用字符串方法会报错。

## 2. 索引访问要显式收窄

从 \`Record<string, User>\` 里取出来的值可能是 \`undefined\`，在 \`noUncheckedIndexedAccess\` 下尤其明显。

## 3. 不要用 any 绕过错误

用 \`unknown\` 接住未知数据，再用类型守卫收窄。任何 \`any\` 都会把问题推迟到运行时。

> 类型报错不是麻烦，而是编译器在帮你提前发现 bug。`,
  },
]

interface DraftSeed {
  id: string
  title: string
  summary: string
  content: string
  categoryId: string
  tagIds: string[]
  createdAt: string
  updatedAt: string
}

const draftSeeds: DraftSeed[] = [
  {
    id: 'article-010',
    title: '（草稿）React 19 表单校验实践：从受控组件到错误提示',
    summary: '整理登录页与编辑页表单校验的通用写法，待补充无障碍提示部分。',
    content: `# React 19 表单校验实践

## 待补充

- 受控组件与错误提示的联动；
- 提交中的禁用与防重复提交；
- 错误信息的 \`aria-describedby\` 关联。

> 这是一篇草稿，发布前还需要补充示例代码。`,
    categoryId: 'cat-frontend',
    tagIds: ['tag-react', 'tag-ts'],
    createdAt: '2026-12-15T08:00:00.000Z',
    updatedAt: '2026-12-16T09:30:00.000Z',
  },
  {
    id: 'article-011',
    title: '（草稿）周复盘：这一周踩过的三个构建坑',
    summary: '记录本地构建与 CI 不一致的排查过程。',
    content: `# 本周复盘

1. 本地 Node 版本与 CI 不一致导致构建失败；
2. 环境变量大小写写错，生产包仍走 Mock；
3. 忘记清理未使用的导入，lint 阶段才暴露。

> 草稿：等下周补完每个问题的具体报错信息再发布。`,
    categoryId: 'cat-learning',
    tagIds: ['tag-retro', 'tag-build'],
    createdAt: '2026-12-16T02:00:00.000Z',
    updatedAt: '2026-12-16T02:40:00.000Z',
  },
]

const commentTexts = [
  '写得很清楚，收藏了。',
  '这个思路很实用，感谢分享！',
  '想问一下文中的配置在 React 19 下也适用吗？',
  '已转发给同学一起学习。',
  '看完正好解决了我的疑问。',
  '期待后续更新～',
  '总结得很到位，尤其是排查顺序那部分。',
  '照着做了一遍，确实有效。',
]

const commentAuthors = ['访客A', '访客B', 'guest', '同学C', '读者D', '访客E', '读者F', '访客G']

function buildArticles(): Article[] {
  const published: Article[] = publishedSeeds.map((seed) => ({
    id: seed.id,
    title: seed.title,
    summary: seed.summary,
    content: seed.content,
    status: 'published',
    authorId: AUTHOR_ID,
    categoryId: seed.categoryId,
    tagIds: [...seed.tagIds],
    viewCount: seed.viewCount,
    likeCount: seed.likeCount,
    favoriteCount: 0,
    commentCount: seed.commentCount,
    createdAt: seed.publishedAt,
    updatedAt: seed.publishedAt,
    publishedAt: seed.publishedAt,
  }))

  const drafts: Article[] = draftSeeds.map((seed) => ({
    id: seed.id,
    title: seed.title,
    summary: seed.summary,
    content: seed.content,
    status: 'draft',
    authorId: AUTHOR_ID,
    categoryId: seed.categoryId,
    tagIds: [...seed.tagIds],
    viewCount: 0,
    likeCount: 0,
    favoriteCount: 0,
    commentCount: 0,
    createdAt: seed.createdAt,
    updatedAt: seed.updatedAt,
  }))

  return [...published, ...drafts]
}

/** 按每篇文章的 commentCount 生成占位评论，保证列表数量与计数一致 */
function buildComments(): Comment[] {
  const comments: Comment[] = []
  const hour = 60 * 60 * 1000

  publishedSeeds.forEach((article, articleIndex) => {
    const publishedAt = new Date(article.publishedAt).getTime()
    for (let k = 0; k < article.commentCount; k += 1) {
      const baseTime = publishedAt + (k + 1) * hour
      comments.push({
        id: `comment-${articleIndex + 1}-${k + 1}`,
        articleId: article.id,
        parentId: k === 1 ? `comment-${articleIndex + 1}-1` : null,
        authorName: commentAuthors[(articleIndex + k) % commentAuthors.length],
        content: commentTexts[(articleIndex * 2 + k) % commentTexts.length],
        createdAt: new Date(baseTime).toISOString(),
      })
    }
  })

  return comments
}

export function createSeed(): DbShape {
  return {
    version: 1,
    users: users.map((user) => ({ ...user })),
    categories: categories.map((category) => ({ ...category })),
    tags: tags.map((tag) => ({ ...tag })),
    articles: buildArticles(),
    comments: buildComments(),
    sessions: {},
    likedArticleIds: [],
    favoriteArticleIds: [],
  }
}
