import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ErrorState from '../../../components/ErrorState'
import Loading from '../../../components/Loading'
import Modal from '../../../components/Modal'
import { useToast } from '../../../components/useToast'
import {
  createArticle,
  getArticleById,
  getErrorMessage,
  listCategories,
  listTags,
  unpublishArticle,
  updateArticle,
} from '../../../services'
import type { UpdateArticlePayload } from '../../../services'
import { useAuth } from '../../../store/useAuth'
import type { Article, ArticleStatus, Category, Tag } from '../../../types'
import { useDiscovery } from '../../discovery/store/useDiscovery'
import MarkdownPreview from '../components/MarkdownPreview'
import { countWords, estimateReadingTime, formatClock, formatDateTime } from '../utils/format'
import styles from './AdminEditorPage.module.css'

interface EditorForm {
  title: string
  content: string
  summary: string
  categoryId: string
  tagIds: string[]
  coverUrl: string
}

interface ArticleMeta {
  createdAt?: string
  updatedAt?: string
  publishedAt?: string
}

type ViewMode = 'edit' | 'split' | 'preview'
type ConfirmKind = 'publish' | 'unpublish' | 'leave' | null

const EMPTY_FORM: EditorForm = {
  title: '',
  content: '',
  summary: '',
  categoryId: '',
  tagIds: [],
  coverUrl: '',
}

const SUMMARY_MAX = 300
const AUTO_SAVE_DELAY = 2500

function formsEqual(a: EditorForm, b: EditorForm): boolean {
  return (
    a.title === b.title &&
    a.content === b.content &&
    a.summary === b.summary &&
    a.categoryId === b.categoryId &&
    a.coverUrl === b.coverUrl &&
    a.tagIds.length === b.tagIds.length &&
    a.tagIds.every((id, index) => id === b.tagIds[index])
  )
}

function toPayload(form: EditorForm): UpdateArticlePayload {
  return {
    title: form.title.trim(),
    content: form.content,
    summary: form.summary.trim(),
    categoryId: form.categoryId,
    tagIds: form.tagIds,
    coverUrl: form.coverUrl.trim() || undefined,
  }
}

const FORMAT_TOOLS: Array<{
  label: string
  title: string
  kind: 'wrap' | 'line' | 'insert'
  before?: string
  after?: string
  placeholder?: string
  prefix?: string
}> = [
  { label: 'H2', title: '二级标题', kind: 'line', prefix: '## ' },
  { label: 'B', title: '加粗', kind: 'wrap', before: '**', after: '**', placeholder: '加粗文字' },
  { label: 'I', title: '斜体', kind: 'wrap', before: '*', after: '*', placeholder: '斜体文字' },
  { label: '引用', title: '引用', kind: 'line', prefix: '> ' },
  { label: '代码', title: '行内代码', kind: 'wrap', before: '`', after: '`', placeholder: 'code' },
  {
    label: '代码块',
    title: '代码块',
    kind: 'wrap',
    before: '```\n',
    after: '\n```',
    placeholder: '在这里写代码',
  },
  { label: '列表', title: '无序列表', kind: 'line', prefix: '- ' },
  { label: '1.', title: '有序列表', kind: 'line', prefix: '1. ' },
  {
    label: '链接',
    title: '链接',
    kind: 'wrap',
    before: '[',
    after: '](https://)',
    placeholder: '链接文字',
  },
  { label: '分割线', title: '分割线', kind: 'insert', before: '\n---\n' },
]

export default function AdminEditorPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()
  const { reloadAll } = useDiscovery()

  const [pageState, setPageState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [form, setForm] = useState<EditorForm>(EMPTY_FORM)
  const [saved, setSaved] = useState<EditorForm>(EMPTY_FORM)
  const [articleId, setArticleId] = useState<string | null>(null)
  const [articleStatus, setArticleStatus] = useState<ArticleStatus>('draft')
  const [meta, setMeta] = useState<ArticleMeta>({})
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)

  const [saving, setSaving] = useState(false)
  const [autoSaving, setAutoSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('split')
  const [confirm, setConfirm] = useState<ConfirmKind>(null)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const savingRef = useRef(false)
  const currentIdRef = useRef<string | null>(null)

  // ───────────── 初始化：加载分类标签与文章 ─────────────
  useEffect(() => {
    // 新建文章自动保存后地址栏会变为 /admin/editor/:id，此时保留当前表单，不重新加载
    if (id && currentIdRef.current === id) return

    let cancelled = false
    const load = async () => {
      setPageState('loading')
      setLoadError(null)
      try {
        const [categoryRes, tagRes] = await Promise.all([listCategories(), listTags()])
        if (cancelled) return
        setCategories(categoryRes.data)
        setTags(tagRes.data)

        if (id) {
          const articleRes = await getArticleById(id)
          if (cancelled) return
          const article = articleRes.data
          const loadedForm: EditorForm = {
            title: article.title,
            content: article.content,
            summary: article.summary,
            categoryId: article.categoryId,
            tagIds: [...article.tagIds],
            coverUrl: article.coverUrl ?? '',
          }
          currentIdRef.current = article.id
          setArticleId(article.id)
          setArticleStatus(article.status)
          setMeta({
            createdAt: article.createdAt,
            updatedAt: article.updatedAt,
            publishedAt: article.publishedAt,
          })
          setForm(loadedForm)
          setSaved(loadedForm)
          setLastSavedAt(new Date(article.updatedAt))
        } else {
          const initial: EditorForm = { ...EMPTY_FORM, categoryId: categoryRes.data[0]?.id ?? '' }
          currentIdRef.current = null
          setArticleId(null)
          setArticleStatus('draft')
          setMeta({})
          setForm(initial)
          setSaved(initial)
          setLastSavedAt(null)
        }
        setSaveError(null)
        setPageState('ready')
      } catch (err) {
        if (cancelled) return
        setLoadError(getErrorMessage(err, '加载文章失败，请稍后重试'))
        setPageState('error')
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const isDirty = useMemo(() => !formsEqual(form, saved), [form, saved])
  const busy = saving || autoSaving
  const wordCount = useMemo(() => countWords(form.content), [form.content])
  const readingTime = useMemo(() => estimateReadingTime(wordCount), [wordCount])
  const coverPreview = /^https?:\/\//i.test(form.coverUrl.trim()) ? form.coverUrl.trim() : ''

  // ───────────── 保存（草稿 / 发布 / 更新） ─────────────
  const saveArticle = useCallback(
    async (options: {
      status: 'draft' | 'published'
      silent?: boolean
    }): Promise<Article | null> => {
      const { status: targetStatus, silent = false } = options
      const currentForm = form
      const title = currentForm.title.trim()

      if (!title) {
        if (!silent) {
          setSaveError('请先填写文章标题')
          showToast('请先填写文章标题', { variant: 'error' })
        }
        return null
      }
      if (!currentForm.categoryId) {
        if (!silent) {
          setSaveError('请选择文章分类')
          showToast('请选择文章分类', { variant: 'error' })
        }
        return null
      }
      if (targetStatus === 'published' && !currentForm.content.trim()) {
        if (!silent) {
          setSaveError('发布前请先填写正文内容')
          showToast('发布前请先填写正文内容', { variant: 'error' })
        }
        return null
      }
      if (savingRef.current) return null

      savingRef.current = true
      if (silent) setAutoSaving(true)
      else setSaving(true)
      setSaveError(null)

      const wasPublished = articleStatus === 'published'
      try {
        const payload = toPayload(currentForm)
        let result: Article

        if (articleId) {
          const response = await updateArticle(articleId, { ...payload, status: targetStatus })
          result = response.data
        } else {
          const response = await createArticle({
            title,
            summary: payload.summary ?? '',
            content: currentForm.content,
            coverUrl: payload.coverUrl,
            status: targetStatus,
            authorId: user?.id ?? 'user-author',
            categoryId: currentForm.categoryId,
            tagIds: currentForm.tagIds,
          })
          result = response.data
          currentIdRef.current = result.id
          setArticleId(result.id)
          navigate(`/admin/editor/${result.id}`, { replace: true })
        }

        // 保存的是发起请求时的快照；若期间继续输入，isDirty 仍为 true，会触发下一次自动保存
        setSaved(currentForm)
        setArticleStatus(result.status)
        setMeta({
          createdAt: result.createdAt,
          updatedAt: result.updatedAt,
          publishedAt: result.publishedAt,
        })
        setLastSavedAt(new Date())

        if (targetStatus === 'published') {
          void reloadAll()
          if (!silent) {
            showToast(wasPublished ? '文章已更新' : '文章已发布', { variant: 'success' })
          }
        } else if (!silent) {
          showToast('草稿已保存', { variant: 'success' })
        }
        return result
      } catch (err) {
        const message = getErrorMessage(err, '保存失败，请稍后重试')
        setSaveError(message)
        if (!silent) showToast(message, { variant: 'error' })
        return null
      } finally {
        savingRef.current = false
        setSaving(false)
        setAutoSaving(false)
      }
    },
    [form, articleId, articleStatus, user, navigate, showToast, reloadAll],
  )

  const handleSaveDraft = () => {
    if (busy) return
    void saveArticle({ status: articleStatus === 'published' ? 'published' : 'draft' })
  }

  const handlePublish = () => {
    if (busy) return
    setConfirm('publish')
  }

  const handleConfirmPublish = async () => {
    setConfirm(null)
    await saveArticle({ status: 'published' })
  }

  const handleUnpublish = async () => {
    if (!articleId || busy) return
    setSaving(true)
    setSaveError(null)
    try {
      const response = await unpublishArticle(articleId)
      const article = response.data
      setArticleStatus(article.status)
      setMeta({
        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
        publishedAt: article.publishedAt,
      })
      setLastSavedAt(new Date())
      showToast('已撤回为草稿', { variant: 'success' })
      void reloadAll()
    } catch (err) {
      const message = getErrorMessage(err, '撤回失败，请稍后重试')
      setSaveError(message)
      showToast(message, { variant: 'error' })
    } finally {
      setSaving(false)
      setConfirm(null)
    }
  }

  // 草稿自动保存：停止输入 2.5 秒后静默保存
  useEffect(() => {
    if (pageState !== 'ready' || articleStatus !== 'draft' || !isDirty || !form.title.trim()) return
    if (saving || autoSaving) return
    const timer = window.setTimeout(() => {
      void saveArticle({ status: 'draft', silent: true })
    }, AUTO_SAVE_DELAY)
    return () => window.clearTimeout(timer)
  }, [pageState, articleStatus, isDirty, form.title, saving, autoSaving, saveArticle])

  // 离开页面前提醒未保存修改
  useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  // Ctrl / Cmd + S 保存
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        if (pageState === 'ready' && !saving && !autoSaving) {
          void saveArticle({ status: articleStatus === 'published' ? 'published' : 'draft' })
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pageState, saving, autoSaving, articleStatus, saveArticle])

  // ───────────── 表单操作 ─────────────
  const updateForm = <K extends keyof EditorForm>(key: K, value: EditorForm[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  const handleContentChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    updateForm('content', event.target.value)
  }

  const toggleTag = (tagId: string) => {
    setForm((previous) => ({
      ...previous,
      tagIds: previous.tagIds.includes(tagId)
        ? previous.tagIds.filter((item) => item !== tagId)
        : [...previous.tagIds, tagId],
    }))
  }

  const applyTool = (tool: (typeof FORMAT_TOOLS)[number]) => {
    const textarea = textareaRef.current
    if (!textarea) return
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const content = form.content

    if (tool.kind === 'insert') {
      const text = tool.before ?? ''
      const nextContent = `${content.slice(0, start)}${text}${content.slice(end)}`
      updateForm('content', nextContent)
      const caret = start + text.length
      window.requestAnimationFrame(() => {
        textarea.focus()
        textarea.setSelectionRange(caret, caret)
      })
      return
    }

    if (tool.kind === 'line') {
      const prefix = tool.prefix ?? ''
      const lineStart = content.lastIndexOf('\n', start - 1) + 1
      const nextBreak = content.indexOf('\n', end)
      const lineEnd = nextBreak === -1 ? content.length : nextBreak
      const block = content.slice(lineStart, lineEnd)
      const nextBlock = block
        .split('\n')
        .map((line) => (line.startsWith(prefix) ? line : `${prefix}${line}`))
        .join('\n')
      updateForm('content', content.slice(0, lineStart) + nextBlock + content.slice(lineEnd))
      const caret = lineStart + nextBlock.length
      window.requestAnimationFrame(() => {
        textarea.focus()
        textarea.setSelectionRange(caret, caret)
      })
      return
    }

    const before = tool.before ?? ''
    const after = tool.after ?? ''
    const selected = content.slice(start, end) || tool.placeholder || ''
    updateForm(
      'content',
      `${content.slice(0, start)}${before}${selected}${after}${content.slice(end)}`,
    )
    const selectionStart = start + before.length
    const selectionEnd = selectionStart + selected.length
    window.requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(selectionStart, selectionEnd)
    })
  }

  const handleBackClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isDirty) {
      event.preventDefault()
      setConfirm('leave')
    }
  }

  const saveIndicator = (() => {
    if (busy) return '保存中…'
    if (saveError) return '保存失败'
    if (isDirty) {
      return articleStatus === 'draft'
        ? '有未保存的修改，停止输入后自动保存'
        : '有未保存的修改，点击「更新文章」后生效'
    }
    if (lastSavedAt) return `已保存 ${formatClock(lastSavedAt)}`
    return '尚未保存'
  })()

  if (pageState === 'loading') {
    return (
      <div className={styles.page}>
        <Loading block text="正在加载编辑器…" />
      </div>
    )
  }

  if (pageState === 'error') {
    return (
      <div className={styles.page}>
        <ErrorState
          message={loadError ?? '加载文章失败'}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
        <p className={styles.backLinkCenter}>
          <Link to="/admin/articles">← 返回文章列表</Link>
        </p>
      </div>
    )
  }

  const isPublished = articleStatus === 'published'

  return (
    <div className={styles.page}>
      <header className={styles.editorHeader}>
        <div className={styles.headerLeft}>
          <Link to="/admin/articles" className={styles.backLink} onClick={handleBackClick}>
            ← 返回文章列表
          </Link>
          <div className={styles.headingRow}>
            <h1 className={styles.title}>
              {isPublished ? '编辑已发布文章' : articleId ? '编辑草稿' : '写新文章'}
            </h1>
            <span
              className={
                isPublished
                  ? `${styles.badge} ${styles.badgePublished}`
                  : `${styles.badge} ${styles.badgeDraft}`
              }
            >
              {isPublished ? '已发布' : '草稿'}
            </span>
          </div>
          <p className={styles.saveStatus} role="status">
            {saveIndicator}
          </p>
        </div>

        <div className={styles.headerActions}>
          {isPublished ? (
            <>
              <button
                type="button"
                className={styles.ghostButton}
                onClick={() => setConfirm('unpublish')}
                disabled={busy}
              >
                撤回为草稿
              </button>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleSaveDraft}
                disabled={busy}
              >
                {busy ? '保存中…' : '更新文章'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={styles.ghostButton}
                onClick={handleSaveDraft}
                disabled={busy}
              >
                {busy ? '保存中…' : '保存草稿'}
              </button>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handlePublish}
                disabled={busy}
              >
                发布文章
              </button>
            </>
          )}
        </div>
      </header>

      {saveError ? (
        <p className={styles.errorBanner} role="alert">
          {saveError}
        </p>
      ) : null}

      <div className={styles.workspace}>
        <section className={styles.editorCard} aria-label="正文编辑">
          <div className={styles.titleRow}>
            <label className={styles.srOnly} htmlFor="article-title">
              文章标题
            </label>
            <input
              id="article-title"
              className={styles.titleInput}
              type="text"
              placeholder="请输入文章标题"
              maxLength={100}
              value={form.title}
              onChange={(event) => updateForm('title', event.target.value)}
            />
          </div>

          <div className={styles.editorToolbar}>
            <div className={styles.viewSwitch} role="group" aria-label="视图模式">
              {(
                [
                  { key: 'edit', label: '编辑' },
                  { key: 'split', label: '分屏' },
                  { key: 'preview', label: '预览' },
                ] as Array<{ key: ViewMode; label: string }>
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={
                    viewMode === item.key
                      ? `${styles.viewButton} ${styles.viewButtonActive}`
                      : styles.viewButton
                  }
                  aria-pressed={viewMode === item.key}
                  onClick={() => setViewMode(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {viewMode !== 'preview' ? (
              <div className={styles.formatTools} role="toolbar" aria-label="Markdown 快捷排版">
                {FORMAT_TOOLS.map((tool) => (
                  <button
                    key={tool.label}
                    type="button"
                    className={styles.toolButton}
                    title={tool.title}
                    aria-label={tool.title}
                    onClick={() => applyTool(tool)}
                  >
                    {tool.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div
            className={
              viewMode === 'split'
                ? `${styles.editorBody} ${styles.editorBodySplit}`
                : styles.editorBody
            }
          >
            {viewMode !== 'preview' ? (
              <textarea
                ref={textareaRef}
                className={styles.textarea}
                aria-label="Markdown 正文"
                placeholder="在这里用 Markdown 写作，例如：&#10;&#10;# 一级标题&#10;&#10;正文段落，支持 **加粗**、*斜体*、`行内代码` 与列表。"
                spellCheck={false}
                value={form.content}
                onChange={handleContentChange}
              />
            ) : null}
            {viewMode !== 'edit' ? (
              <div className={styles.previewPane} aria-label="实时预览">
                <MarkdownPreview source={form.content} />
              </div>
            ) : null}
          </div>
        </section>

        <aside className={styles.sidebar} aria-label="文章设置">
          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>发布设置</h2>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="article-category">
                分类
              </label>
              <select
                id="article-category"
                className={styles.select}
                value={form.categoryId}
                onChange={(event) => updateForm('categoryId', event.target.value)}
              >
                {categories.length === 0 ? <option value="">暂无分类</option> : null}
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {categories.length === 0 ? (
                <p className={styles.hint}>
                  还没有分类，请先到 <Link to="/admin/taxonomy">分类与标签</Link> 创建。
                </p>
              ) : null}
            </div>

            <div className={styles.field}>
              <span className={styles.label}>标签（可多选）</span>
              {tags.length === 0 ? (
                <p className={styles.hint}>暂无标签，可在「分类与标签」中创建。</p>
              ) : (
                <div className={styles.tagList}>
                  {tags.map((tag) => {
                    const active = form.tagIds.includes(tag.id)
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        className={
                          active ? `${styles.tagChip} ${styles.tagChipActive}` : styles.tagChip
                        }
                        aria-pressed={active}
                        onClick={() => toggleTag(tag.id)}
                      >
                        #{tag.name}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.labelRow} htmlFor="article-summary">
                <span>摘要</span>
                <span className={styles.counter}>
                  {form.summary.length}/{SUMMARY_MAX}
                </span>
              </label>
              <textarea
                id="article-summary"
                className={styles.summaryInput}
                rows={4}
                maxLength={SUMMARY_MAX}
                placeholder="留空时由正文自动截取约 120 字"
                value={form.summary}
                onChange={(event) => updateForm('summary', event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="article-cover">
                封面图地址（可选）
              </label>
              <input
                id="article-cover"
                className={styles.input}
                type="url"
                placeholder="https://example.com/cover.png"
                value={form.coverUrl}
                onChange={(event) => updateForm('coverUrl', event.target.value)}
              />
              {coverPreview ? (
                <img
                  className={styles.coverPreview}
                  src={coverPreview}
                  alt="封面预览"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                  }}
                />
              ) : null}
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>文章信息</h2>
            <dl className={styles.metaList}>
              <div className={styles.metaRow}>
                <dt>正文字数</dt>
                <dd>{wordCount}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>预计阅读</dt>
                <dd>{readingTime} 分钟</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>创建时间</dt>
                <dd>{formatDateTime(meta.createdAt)}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>最近更新</dt>
                <dd>{formatDateTime(meta.updatedAt)}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>发布时间</dt>
                <dd>{formatDateTime(meta.publishedAt)}</dd>
              </div>
            </dl>
            <p className={styles.hint}>
              提示：草稿停止输入 2.5 秒后会自动保存，也可以随时按 Ctrl / ⌘ + S 手动保存。
            </p>
          </section>
        </aside>
      </div>

      <Modal
        open={confirm === 'publish'}
        title="发布文章"
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button type="button" className={styles.ghostButton} onClick={() => setConfirm(null)}>
              取消
            </button>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => void handleConfirmPublish()}
            >
              确认发布
            </button>
          </>
        }
      >
        <p className={styles.modalText}>
          确定发布《{form.title.trim() || '未命名文章'}
          》吗？发布后文章将出现在前台列表，可随时撤回为草稿。
        </p>
      </Modal>

      <Modal
        open={confirm === 'unpublish'}
        title="撤回为草稿"
        onClose={() => {
          if (!saving) setConfirm(null)
        }}
        footer={
          <>
            <button
              type="button"
              className={styles.ghostButton}
              onClick={() => setConfirm(null)}
              disabled={saving}
            >
              取消
            </button>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => void handleUnpublish()}
              disabled={saving}
            >
              {saving ? '处理中…' : '确认撤回'}
            </button>
          </>
        }
      >
        <p className={styles.modalText}>
          确定将《{form.title.trim() || '未命名文章'}
          》撤回为草稿吗？撤回后前台将不再展示这篇文章，草稿仍可在后台继续编辑。
        </p>
      </Modal>

      <Modal
        open={confirm === 'leave'}
        title="放弃未保存的修改？"
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button type="button" className={styles.ghostButton} onClick={() => setConfirm(null)}>
              继续编辑
            </button>
            <button
              type="button"
              className={styles.dangerButton}
              onClick={() => {
                setConfirm(null)
                navigate('/admin/articles')
              }}
            >
              放弃并离开
            </button>
          </>
        }
      >
        <p className={styles.modalText}>
          当前文章有尚未保存的修改，离开后这些修改会丢失。草稿也可以等待自动保存完成后再离开。
        </p>
      </Modal>
    </div>
  )
}
