export const fixtureOrigin = 'http://127.0.0.1:4180'
export const articleId = 'article-001'
export const authorId = 'contract-blog-author'

// 仅供本机测试，使用随机生成的会话 ID。正式账号由 B 的服务验证。
export const accounts = [
  {
    id: 'contract-user-one',
    username: 'contract-reader-one',
    displayName: '联调读者一',
    password: 'test-fixture',
    role: 'guest',
  },
  {
    id: 'contract-user-two',
    username: 'contract-reader-two',
    displayName: '联调读者二',
    password: 'test-fixture',
    role: 'guest',
  },
]
