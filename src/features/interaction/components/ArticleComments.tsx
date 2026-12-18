import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Loading from '../../../components/Loading'
import { createComment, getErrorMessage, listComments } from '../../../services'
import { useAuth } from '../../../store/useAuth'
import type { Comment } from '../../../types'
import { useAsyncResource } from '../../discovery/store/useAsyncResource'
import { AUTHOR_NAME_LIMIT, COMMENT_LIMIT, countComments, validateComment } from '../comments'
import styles from './ArticleComments.module.css'

function CommentThread({
  comments,
  onReply,
  submitting,
}: {
  comments: Comment[]
  onReply: (comment: Comment) => void
  submitting: boolean
}) {
  return (
    <ul className={styles.thread}>
      {comments.map((comment) => (
        <li key={comment.id} className={styles.entry}>
          <div className={styles.metadata}>
            <strong>{comment.authorName}</strong>
            <time dateTime={comment.createdAt}>
              {new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }).format(
                new Date(comment.createdAt),
              )}
            </time>
          </div>
          <p className={styles.content}>{comment.content}</p>
          <button
            className={styles.textButton}
            type="button"
            aria-label={'回复 ' + comment.authorName}
            disabled={submitting}
            onClick={() => onReply(comment)}
          >
            回复
          </button>
          {comment.replies && comment.replies.length > 0 && (
            <CommentThread comments={comment.replies} onReply={onReply} submitting={submitting} />
          )}
        </li>
      ))}
    </ul>
  )
}

export default function ArticleComments({
  articleId,
  onCountChange,
}: {
  articleId: string
  onCountChange?: (count: number) => void
}) {
  const { user } = useAuth()
  const loadComments = useCallback(async () => (await listComments(articleId)).data, [articleId])
  const { state, reload } = useAsyncResource(loadComments, [])
  const [nickname, setNickname] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [parent, setParent] = useState<Comment | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const pending = useRef(false)
  const formId = useId()
  const contentRef = useRef<HTMLTextAreaElement>(null)
  const authorName = nickname ?? user?.displayName ?? ''
  const comments = state.data ?? []
  const loaded = state.status === 'success'
  const commentCount = countComments(comments)

  useEffect(() => {
    void reload()
  }, [reload])

  useEffect(() => {
    if (loaded) onCountChange?.(commentCount)
  }, [commentCount, loaded, onCountChange])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return

    const validationError = validateComment(authorName, content)
    setSubmitError(validationError)
    setSent(false)
    if (validationError) return

    pending.current = true
    setSubmitting(true)
    try {
      await createComment({
        articleId,
        parentId: parent?.id ?? null,
        authorName: authorName.trim(),
        content: content.trim(),
      })
      setParent(null)
      setContent('')
      setSent(true)
      await reload()
    } catch (error: unknown) {
      setSubmitError(getErrorMessage(error, '发表失败，请重试'))
    } finally {
      pending.current = false
      setSubmitting(false)
    }
  }

  function replyTo(comment: Comment) {
    setParent(comment)
    setSent(false)
    setSubmitError(null)
    contentRef.current?.focus()
  }

  return (
    <section className={styles.section} aria-labelledby={formId + '-title'}>
      <h2 id={formId + '-title'}>评论{loaded ? '（' + commentCount + '）' : ''}</h2>
      {(state.status === 'idle' || state.status === 'loading') && (
        <Loading text="正在加载评论…" size="sm" />
      )}
      {state.status === 'error' && (
        <ErrorState message={state.error ?? '评论加载失败'} onRetry={() => void reload()} />
      )}
      {loaded && comments.length === 0 && <Empty title="还没有评论" compact />}
      {comments.length > 0 && (
        <CommentThread comments={comments} onReply={replyTo} submitting={submitting} />
      )}

      <form className={styles.form} aria-label="发表评论" onSubmit={(event) => void submit(event)}>
        <div className={styles.target}>
          <h3>{parent ? '回复 ' + parent.authorName : '发表评论'}</h3>
          {parent && (
            <button
              type="button"
              className={styles.textButton}
              disabled={submitting}
              onClick={() => setParent(null)}
            >
              取消回复
            </button>
          )}
        </div>
        <label className={styles.field} htmlFor={formId + '-nickname'}>
          昵称
          <input
            id={formId + '-nickname'}
            value={authorName}
            maxLength={AUTHOR_NAME_LIMIT}
            disabled={submitting}
            onChange={(event) => setNickname(event.target.value)}
          />
        </label>
        <label className={styles.field} htmlFor={formId + '-comment'}>
          评论内容
          <textarea
            id={formId + '-comment'}
            ref={contentRef}
            value={content}
            rows={4}
            maxLength={COMMENT_LIMIT}
            disabled={submitting}
            onChange={(event) => setContent(event.target.value)}
          />
        </label>
        {submitError && (
          <p className={styles.error} role="alert">
            {submitError}
          </p>
        )}
        {sent && <p role="status">已发表</p>}
        <button className={styles.submit} type="submit" disabled={submitting}>
          {submitting ? '发表中…' : parent ? '发送回复' : '发表评论'}
        </button>
      </form>
    </section>
  )
}
