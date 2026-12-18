# 真实收藏接口接入

D 提供收藏路由和迁移。B 的后端先创建 `users(id)` 与 `articles(id, title, status)`，
然后执行 `001-create-favorites.sql`。将真实后端正在使用的 SQLite 连接传入
`createFavoriteHandler({ database, resolveUserId, origin })`。连接应支持事务，
`resolveUserId` 从已经校验的会话返回用户 ID 或 `null`，`origin` 为前端的公开站点 origin。
传入的查询和收藏关系使用同一数据库中的文章 ID；公开文章状态为 `published`。

将收藏处理函数挂载到 `/api` 路由；它接收 Fetch API `Request`，
返回 `Response` 或 `null`（非收藏路径）。写入仅接受配置的站点 Origin。
将 `GET /api/favorites` 和 `/api/articles/:id/favorite` 都交给处理函数。
收藏列表根据已校验的会话查找账号，只返回该账号收藏的已发布文章 ID 和标题。
文章读取接口的 `favoriteCount` 从 `favorites` 表按文章 ID 计数。
此模块随 B 的服务端进程运行，SQLite 文件存放在持久卷上。

联调环境准备两个可登录的测试账号和一篇预置的已发布文章。同一账号的不同会话
应得到同一个用户 ID；前端从同源 `/api` 请求当前登录用户和文章。在现有博主
资料配置下，博主文章的 `authorId` 默认为 `user-author`；数据库 ID 不同时，
前端构建可设置 `VITE_BLOG_AUTHOR_ID`。实际收藏写入验收以团队测试环境为准。

开发时 `npm run dev` 默认走内置 Mock，可以访问 `/articles/article-001` 联调。
真实 SQLite 路由的集成测试使用 Node.js 22.13+，可运行：

```bash
node --test tests/interaction/favorites.test.mjs
```

`npm run test:contract` 使用本机测试会话和同一个收藏处理器运行浏览器验收。
等待真实 API 接入时可先核对登录回跳、同账号收藏同步和不同账号隔离。
