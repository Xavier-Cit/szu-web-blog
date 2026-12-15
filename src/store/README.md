# 状态管理目录

划分原则：跨页面、跨模块共享的数据放全局 Store；仅单页内部使用的临时状态（表单输入、弹窗开关等）留在组件局部 `useState`。

- A：`readingStore`（文章列表异步状态、当前文章 ID），已接入 `AppProviders`。
- B：`AuthProvider`（登录态与角色）——后续独立挂载。
- C：`DiscoveryProvider`（分类 / 标签 / 归档 / 搜索条件）——后续独立挂载。
- D：`InteractionProvider`（评论 / 点赞 / 收藏）——后续独立挂载。

统一在 `AppProviders` 中组合，避免各自在组件树深处重复挂载 Provider。
