# 发现模块（成员 C）

前台四页 + 后台分类/标签管理，外加公共基础组件与 ESLint 规范。

## 1. 目录结构

```
src/features/discovery/
├── pages/                    # 四个前台页面 + 一个后台管理页
│   ├── CategoriesPage.tsx    # /categories   分类总览 / 单分类文章
│   ├── TagsPage.tsx          # /tags         标签云 / 单标签文章
│   ├── ArchivesPage.tsx      # /archives     年 → 月时间轴归档
│   ├── SearchPage.tsx        # /search       关键词检索 + 排序
│   └── AdminTaxonomyPage.tsx # /admin/taxonomy 分类与标签增删改
├── components/               # 模块内复用组件
│   ├── ArticleCard.tsx       # 文章卡片
│   ├── ArticleList.tsx       # 列表 + 加载 / 失败 / 空 三态
│   └── PageHeader.tsx        # 统一页头
├── store/                    # 全局状态
│   ├── DiscoveryProvider.tsx # 三份 AsyncState + 分类/标签写操作
│   ├── discoveryContext.ts   # Context 定义
│   ├── useDiscovery.ts       # 消费 Hook
│   └── useAsyncResource.ts   # AsyncState 通用封装（含过期响应丢弃）
├── data/                     # 数据源
│   ├── discoverySource.ts    # 数据源接口（唯一依赖契约）
│   ├── localDiscoverySource.ts # 临时实现：localStorage + 220ms 模拟延迟
│   └── demoContent.ts        # 临时示例数据，B 的数据层就绪后删除
└── utils/
    └── selectors.ts          # 纯函数：筛选、排序、归档分组、标签权重
```

## 2. 筛选参数走 URL query，不改路由表

四个前台页面都只用 `?category=slug`、`?tag=slug`、`?year=2026`、`?q=关键词` 表达筛选状态，
**没有在 `src/router/index.tsx`（A 的公共受保护文件）里新增任何路由**。
好处：筛选结果可直接分享、刷新与前进后退都保持状态。

## 3. 数据源替换（B 的请求层就绪后）

页面与 Provider 只依赖 `DiscoverySource` 接口。B 的 `src/services/` 落地后：

1. 新建 `remoteDiscoverySource.ts` 实现同一个 `DiscoverySource`；
2. 把 `store/DiscoveryProvider.tsx` 顶部的 `const source = localDiscoverySource` 换成新实现；
3. 删除 `data/localDiscoverySource.ts` 与 `data/demoContent.ts`。

页面代码一行都不用动。

## 4. 后台页挂载说明（需 A 配合，公共受保护文件）

`AdminTaxonomyPage` 已完成，但把它变成可访问页面需要 A 在两处各加一行：

**`src/router/index.tsx`**

```tsx
import AdminTaxonomyPage from '../features/discovery/pages/AdminTaxonomyPage'

// 在 <Route path="/admin" element={<AdminLayout />}> 内追加：
<Route path="taxonomy" element={<AdminTaxonomyPage />} />
```

**`src/layouts/AdminLayout.tsx`**

```tsx
const sideLinks = [
  { to: '/admin/articles', label: '文章管理' },
  { to: '/admin/editor', label: '写新文章' },
  { to: '/admin/taxonomy', label: '分类与标签' }, // 新增
  { to: '/login', label: '登录页' },
]
```

## 5. 与 `docs/api-contract.md` 的一处口径差异

`api-contract.md` 与 `AGENTS.md` 写的是「分类/标签 CRUD 由 B 负责」，
而小组分工表里 C 负责「后台标签/分类管理」界面。当前实现按**分工表**执行：
C 只做管理界面（表单、校验、二次确认），数据写入仍走 `DiscoverySource` 接口，
B 真接后端时换成自己的实现即可，两边不冲突。