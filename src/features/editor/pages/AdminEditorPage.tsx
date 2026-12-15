import { useParams } from 'react-router-dom'
import PlaceholderPage from '../../../components/PlaceholderPage'

export default function AdminEditorPage() {
  const { id } = useParams<{ id?: string }>()
  const mode = id ? `编辑文章 #${id}` : '新建文章'

  return (
    <PlaceholderPage
      title={`后台编辑器 · ${mode}`}
      path={id ? '/admin/editor/:id' : '/admin/editor'}
      member="B"
      responsibilities="负责文章编辑器占位；后续承载 Markdown 编辑与草稿保存（本阶段不做 Markdown 解析）。"
    >
      <p>当前模式：<code>{mode}</code></p>
    </PlaceholderPage>
  )
}
