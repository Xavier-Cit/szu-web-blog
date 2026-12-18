import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { URL } from 'node:url'
import { createFavoriteHandler } from '../../server/favorites/handler.mjs'

const origin = 'https://blog.example.test'
const migration = readFileSync(
  new URL('../../server/favorites/001-create-favorites.sql', import.meta.url),
  'utf8',
)

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'blog-favorites-'))
  const path = join(directory, 'blog.sqlite')
  const database = new DatabaseSync(path)
  const connections = [database]
  database.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY);
    CREATE TABLE articles (id TEXT PRIMARY KEY, title TEXT NOT NULL, status TEXT NOT NULL);
    INSERT INTO users VALUES ('user-a'), ('user-b');
    INSERT INTO articles VALUES
      ('article-001', '第一篇文章', 'published'),
      ('article-002', '第二篇文章', 'published'),
      ('article-010', '草稿', 'draft');
  `)
  database.exec(migration)
  t.after(() => {
    for (const connection of connections) connection.close()
    rmSync(directory, { force: true, recursive: true })
  })

  // Two sessions represent separate browsers of the same user.
  const sessions = new Map([
    ['session-a-first', 'user-a'],
    ['session-a-second', 'user-a'],
    ['session-b', 'user-b'],
  ])
  function connect(connection) {
    const handler = createFavoriteHandler({
      database: connection,
      resolveUserId: (request) => sessions.get(request.headers.get('Authorization')) ?? null,
      origin,
    })
    return async function request(
      method,
      session,
      { articleId = 'article-001', requestOrigin = origin, path } = {},
    ) {
      const headers = { Origin: requestOrigin }
      if (session) headers.Authorization = session
      const response = await handler(
        new globalThis.Request(origin + (path ?? '/api/articles/' + articleId + '/favorite'), {
          method,
          headers,
        }),
      )
      return { status: response.status, body: await response.json() }
    }
  }
  function connectOtherDevice() {
    const connection = new DatabaseSync(path)
    connections.push(connection)
    return connect(connection)
  }

  return { database, connectOtherDevice, request: connect(database) }
}

test('收藏与取消幂等，同一账号跨会话共享状态，不同账号隔离', async (t) => {
  const { request, connectOtherDevice } = fixture(t)
  const secondDevice = connectOtherDevice()

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await request('PUT', 'session-a-first')
    assert.equal(response.status, 200)
    assert.deepEqual(response.body.data, { favorited: true, favoriteCount: 1 })
  }
  assert.deepEqual((await secondDevice('GET', 'session-a-second')).body.data, {
    favorited: true,
    favoriteCount: 1,
  })
  assert.deepEqual((await secondDevice('GET', 'session-b')).body.data, {
    favorited: false,
    favoriteCount: 1,
  })

  await secondDevice('PUT', 'session-b')
  for (let attempt = 0; attempt < 2; attempt += 1) {
    assert.deepEqual((await secondDevice('DELETE', 'session-a-second')).body.data, {
      favorited: false,
      favoriteCount: 1,
    })
  }
  assert.deepEqual((await request('GET', 'session-a-first')).body.data, {
    favorited: false,
    favoriteCount: 1,
  })
  assert.deepEqual((await request('GET', 'session-b')).body.data, {
    favorited: true,
    favoriteCount: 1,
  })
})

test('收藏拒绝访客、不可公开文章和其他来源的写入，删除文章清理收藏', async (t) => {
  const { database, request } = fixture(t)
  assert.equal((await request('GET')).body.code, 40100)
  assert.equal((await request('PUT')).status, 401)
  assert.equal((await request('PUT', 'session-a-first', { articleId: 'article-010' })).status, 404)
  assert.equal((await request('GET', 'session-a-first', { articleId: 'missing' })).status, 404)
  assert.equal(
    (await request('PUT', 'session-a-first', { requestOrigin: 'https://other.example.test' }))
      .status,
    403,
  )
  await request('PUT', 'session-a-first')
  database.exec("DELETE FROM articles WHERE id = 'article-001'")
  assert.equal(database.prepare('SELECT COUNT(*) AS total FROM favorites').get().total, 0)
  assert.equal((await request('GET', 'session-a-first')).status, 404)
})

test('收藏列表要求登录，按账号隔离且只列出已发布文章', async (t) => {
  const { database, request, connectOtherDevice } = fixture(t)
  const path = '/api/favorites'
  const otherDevice = connectOtherDevice()
  const readList = (session) => otherDevice('GET', session, { path })

  assert.equal((await readList()).status, 401)
  assert.equal((await request('DELETE', 'session-a-first', { path })).status, 405)
  assert.deepEqual((await readList('session-a-second')).body.data, [])
  await request('PUT', 'session-a-first')
  await request('PUT', 'session-a-first', { articleId: 'article-002' })
  await request('PUT', 'session-b', { articleId: 'article-002' })

  const firstArticle = { id: 'article-001', title: '第一篇文章' }
  const secondArticle = { id: 'article-002', title: '第二篇文章' }
  assert.deepEqual((await readList('session-a-second')).body.data, [secondArticle, firstArticle])
  assert.deepEqual((await readList('session-b')).body.data, [secondArticle])

  database.exec("UPDATE articles SET status = 'draft' WHERE id = 'article-002'")
  assert.deepEqual((await readList('session-a-second')).body.data, [firstArticle])
  assert.deepEqual((await readList('session-b')).body.data, [])
  await request('DELETE', 'session-a-first')
  assert.deepEqual((await readList('session-a-second')).body.data, [])
})
