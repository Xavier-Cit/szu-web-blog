# 请求层目录

负责人：B。后续放置统一请求层（封装 fetch、统一响应解包与错误处理）。

前后端数据契约见 `docs/api-contract.md`；返回结构统一使用 `src/types` 中的
`ApiResponse<T>` 与 `PaginatedResult<T>`，本阶段仅预留目录。
