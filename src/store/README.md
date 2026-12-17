# 状态管理目录

划分原则：跨页面、跨模块共享的数据放全局 Store；仅单页内部使用的临时状态（表单输入、弹窗开关等）留在组件局部 `useState`。

- A：`readingStore`（文章列表异步状态、当前文章 ID），已接入 `AppProviders`。
- B：`AuthProvider`（登录态与角色），已接入 `AppProviders`。
  - `authContext.ts`：`AuthContext` 与 `AuthContextValue` 类型（独立文件，避免 react-refresh 警告）。
  - `authStore.tsx`：`AuthProvider`，挂载时调用 `getCurrentUser()` 恢复登录态；`login / logout` 内部调 `src/services/auth.ts`。
  - `useAuth.ts`：`useAuth()` hook，返回 `{ user, initializing, isAuthor, login, logout }`。
- C：`DiscoveryProvider`（分类 / 标签 / 归档 / 搜索条件），已接入 `AppProviders`。
- D：`InteractionProvider`（评论 / 点赞 / 收藏）——后续独立挂载。

统一在 `AppProviders` 中组合，避免各自在组件树深处重复挂载 Provider。
当前挂载顺序：`ToastProvider → ReadingProvider → AuthProvider → DiscoveryProvider`。
