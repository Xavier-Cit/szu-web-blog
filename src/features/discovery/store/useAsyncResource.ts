import { useCallback, useRef, useState } from 'react'
import type { AsyncState } from '../../../types'

interface UseAsyncResourceResult<T> {
  state: AsyncState<T>
  reload: () => Promise<void>
}

/**
 * 把「一次异步读取」封装成契约要求的 AsyncState（idle / loading / success / error）。
 *
 * 设计要点：
 * - 重试时保留上一次的数据（`loading` 期间不清空），避免列表闪烁；
 * - 用递增的 requestId 丢弃过期响应，防止先发后到的请求覆盖最新结果。
 */
export function useAsyncResource<T>(
  loader: () => Promise<T>,
  initialData: T,
): UseAsyncResourceResult<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: initialData,
    status: 'idle',
    error: null,
  })
  const requestIdRef = useRef(0)

  const reload = useCallback(async () => {
    requestIdRef.current += 1
    const requestId = requestIdRef.current

    setState((previous) => ({ data: previous.data, status: 'loading', error: null }))

    try {
      const data = await loader()
      if (requestId !== requestIdRef.current) return
      setState({ data, status: 'success', error: null })
    } catch (error) {
      if (requestId !== requestIdRef.current) return
      setState((previous) => ({
        data: previous.data,
        status: 'error',
        error: error instanceof Error ? error.message : '请求失败，请稍后重试',
      }))
    }
  }, [loader])

  return { state, reload }
}
