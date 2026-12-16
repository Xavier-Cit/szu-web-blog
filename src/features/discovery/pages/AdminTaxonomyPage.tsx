import { useState, type FormEvent } from 'react'
import Empty from '../../../components/Empty'
import ErrorState from '../../../components/ErrorState'
import Loading from '../../../components/Loading'
import Modal from '../../../components/Modal'
import { useToast } from '../../../components/useToast'
import type { Category, Tag } from '../../../types'
import PageHeader from '../components/PageHeader'
import { useDiscovery } from '../store/useDiscovery'
import styles from './AdminTaxonomyPage.module.css'

type TaxonomyKind = 'category' | 'tag'

interface FormValues {
  name: string
  slug: string
  description: string
}

const EMPTY_FORM: FormValues = { name: '', slug: '', description: '' }
const SLUG_PATTERN = /^[a-z0-9-]+$/

/**
 * 后台「分类 / 标签管理」：增删改 + 文章数展示。
 *
 * 注意：本页需要挂到 `/admin/taxonomy`，路由由成员 A 在 `src/router/index.tsx` 添加，
 * 侧边栏入口由 A 在 `src/layouts/AdminLayout.tsx` 添加（两者均为公共受保护文件），
 * 具体 patch 见 `src/features/discovery/README.md`。
 */
export default function AdminTaxonomyPage() {
  const {
    categoriesState,
    tagsState,
    createCategory,
    updateCategory,
    deleteCategory,
    createTag,
    updateTag,
    deleteTag,
    reloadCategories,
    reloadTags,
  } = useDiscovery()
  const { showToast } = useToast()

  const [kind, setKind] = useState<TaxonomyKind>('category')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Category | Tag | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const isCategory = kind === 'category'
  const rows: (Category | Tag)[] = (isCategory ? categoriesState.data : tagsState.data) ?? []
  const listState = isCategory ? categoriesState : tagsState
  const listLabel = isCategory ? '分类' : '标签'

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (item: Category | Tag) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      slug: item.slug,
      description: 'description' in item ? (item.description ?? '') : '',
    })
    setFormError(null)
    setFormOpen(true)
  }

  const closeForm = () => {
    if (submitting) return
    setFormOpen(false)
    setFormError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const name = form.name.trim()
    const slug = form.slug.trim().toLowerCase()
    const description = form.description.trim()

    if (!name) {
      setFormError('名称不能为空')
      return
    }
    if (!SLUG_PATTERN.test(slug)) {
      setFormError('slug 只能包含小写字母、数字和连字符，例如 frontend-notes')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      if (isCategory) {
        const payload = { name, slug, description: description || undefined }
        if (editingId) {
          await updateCategory(editingId, payload)
        } else {
          await createCategory(payload)
        }
      } else if (editingId) {
        await updateTag(editingId, { name, slug })
      } else {
        await createTag({ name, slug })
      }

      showToast(editingId ? `${listLabel}已更新` : `${listLabel}已创建`, { variant: 'success' })
      setFormOpen(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : '操作失败，请稍后重试'
      setFormError(message)
      showToast(message, { variant: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const requestDelete = (item: Category | Tag) => {
    setDeleteError(null)
    setDeleteTarget(item)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return

    setDeleting(true)
    setDeleteError(null)

    try {
      if (isCategory) {
        await deleteCategory(deleteTarget.id)
      } else {
        await deleteTag(deleteTarget.id)
      }
      showToast(`${listLabel}已删除`, { variant: 'success' })
      setDeleteTarget(null)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : '删除失败，请稍后重试')
    } finally {
      setDeleting(false)
    }
  }

  const renderTable = () => {
    if (listState.status === 'error') {
      return (
        <ErrorState
          message={listState.error ?? `加载${listLabel}失败`}
          onRetry={() => {
            void (isCategory ? reloadCategories() : reloadTags())
          }}
        />
      )
    }

    if (listState.status === 'idle' || listState.status === 'loading') {
      return <Loading block text={`正在加载${listLabel}…`} />
    }

    if (rows.length === 0) {
      return (
        <Empty
          title={`还没有${listLabel}`}
          description={`点右上角的「新建${listLabel}」添加第一个。`}
          action={
            <button type="button" className={styles.primaryButton} onClick={openCreate}>
              新建{listLabel}
            </button>
          }
        />
      )
    }

    return (
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">名称</th>
              <th scope="col">slug</th>
              {isCategory ? <th scope="col" className={styles.descriptionCell}>简介</th> : null}
              <th scope="col" className={styles.numeric}>
                文章数
              </th>
              <th scope="col" className={styles.actions}>
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className={styles.nameCell}>{row.name}</td>
                <td>
                  <code className={styles.slug}>{row.slug}</code>
                </td>
                {isCategory ? (
                  <td className={styles.descriptionCell}>
                    {'description' in row ? (row.description ?? '—') : '—'}
                  </td>
                ) : null}
                <td className={styles.numeric}>{row.articleCount}</td>
                <td className={styles.actions}>
                  <button
                    type="button"
                    className={styles.textButton}
                    onClick={() => openEdit(row)}
                  >
                    编辑
                  </button>
                  <button
                    type="button"
                    className={`${styles.textButton} ${styles.danger}`}
                    onClick={() => requestDelete(row)}
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <section>
      <PageHeader title="分类与标签" description="前台发现模块的数据来源，改动后前台立即生效。">
        <button type="button" className={styles.primaryButton} onClick={openCreate}>
          新建{listLabel}
        </button>
      </PageHeader>

      <div className={styles.tabs} role="tablist" aria-label="分类与标签切换">
        <button
          type="button"
          role="tab"
          aria-selected={isCategory}
          className={isCategory ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setKind('category')}
        >
          分类
          <span className={styles.tabCount}>{(categoriesState.data ?? []).length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isCategory}
          className={isCategory ? styles.tab : `${styles.tab} ${styles.tabActive}`}
          onClick={() => setKind('tag')}
        >
          标签
          <span className={styles.tabCount}>{(tagsState.data ?? []).length}</span>
        </button>
      </div>

      {renderTable()}

      <Modal
        open={formOpen}
        title={editingId ? `编辑${listLabel}` : `新建${listLabel}`}
        onClose={closeForm}
        closeOnMaskClick={false}
        footer={
          <>
            <button type="button" className={styles.secondaryButton} onClick={closeForm}>
              取消
            </button>
            <button
              type="submit"
              form="taxonomy-form"
              className={styles.primaryButton}
              disabled={submitting}
            >
              {submitting ? '保存中…' : '保存'}
            </button>
          </>
        }
      >
        <form id="taxonomy-form" className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="taxonomy-name">
              名称
            </label>
            <input
              id="taxonomy-name"
              className={styles.input}
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder={isCategory ? '例如：前端工程' : '例如：TypeScript'}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="taxonomy-slug">
              slug
            </label>
            <input
              id="taxonomy-slug"
              className={styles.input}
              value={form.slug}
              onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
              placeholder="例如：frontend"
            />
            <p className={styles.hint}>用于前台地址参数，只能是小写字母、数字和连字符。</p>
          </div>

          {isCategory ? (
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="taxonomy-description">
                简介（可选）
              </label>
              <textarea
                id="taxonomy-description"
                className={styles.textarea}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, description: event.target.value }))
                }
                rows={3}
                placeholder="一句话说明这个分类收什么文章"
              />
            </div>
          ) : null}

          {formError ? (
            <p className={styles.formError} role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      </Modal>

      <Modal
        open={deleteTarget !== null}
        title={`删除${listLabel}`}
        size="sm"
        onClose={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        footer={
          <>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              取消
            </button>
            <button
              type="button"
              className={styles.dangerButton}
              onClick={() => {
                void confirmDelete()
              }}
              disabled={deleting}
            >
              {deleting ? '删除中…' : '确认删除'}
            </button>
          </>
        }
      >
        <p>
          确定要删除「{deleteTarget?.name}」吗？这个操作不可撤销。
        </p>
        {deleteError ? (
          <p className={styles.formError} role="alert">
            {deleteError}
          </p>
        ) : null}
      </Modal>
    </section>
  )
}