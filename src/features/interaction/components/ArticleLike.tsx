import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage, getLikeState, toggleLike } from '../../../services'
import { useAsyncResource } from '../../discovery/store/useAsyncResource'
import styles from './ArticleFavorite.module.css'

export default function ArticleLike({ articleId }: { articleId: string }) {
  const loadLike = useCallback(async () => (await getLikeState(articleId)).data, [articleId])
  const { state, reload } = useAsyncResource(loadLike, null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef(false)

  useEffect(() => {
    void reload()
  }, [reload])

  async function updateLike() {
    if (pending.current || state.status !== 'success') return
    pending.current = true
    setSaving(true)
    setError(null)
    try {
      await toggleLike(articleId)
    } catch (cause: unknown) {
      setError(getErrorMessage(cause, '点赞操作失败，请重试'))
    } finally {
      // 切换请求失败时也重新读取，避免把已生效但响应丢失的操作重复切换。
      await reload()
      pending.current = false
      setSaving(false)
    }
  }

  const liked = state.data?.liked ?? false
  const message = error ?? state.error
  return (
    <div className={styles.controls}>
      <button
        type="button"
        className={styles.action}
        aria-label="点赞文章"
        aria-pressed={liked}
        disabled={saving || state.status !== 'success'}
        onClick={() => void updateLike()}
      >
        {saving ? '保存中…' : liked ? '已点赞' : '点赞'}
      </button>
      {state.data && <span aria-live="polite">{state.data.likeCount} 次点赞</span>}
      {message && (
        <span className={styles.error} role="alert">
          {message}
        </span>
      )}
      {state.status === 'error' && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            setError(null)
            void reload()
          }}
        >
          重试读取点赞状态
        </button>
      )}
    </div>
  )
}
