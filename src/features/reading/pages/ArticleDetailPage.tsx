import { Link, useParams } from 'react-router-dom'
import PlaceholderPage from '../../../components/PlaceholderPage'

export default function ArticleDetailPage() {
  const { id } = useParams<{ id: string }>()

  return (
    <PlaceholderPage
      title="文章详情"
      path="/articles/:id"
      member="A"
      responsibilities="负责文章详情阅读页占位；后续承载 Markdown 正文渲染与阅读状态统计（本阶段仅占位）。"
    >
      <p>当前文章 ID：<code>{id}</code></p>
      <p><Link to="/">返回首页</Link></p>
    </PlaceholderPage>
  )
}
