import { Link } from 'react-router-dom'
import PlaceholderPage from '../../../components/PlaceholderPage'

export default function AdminArticlesPage() {
  return (
    <PlaceholderPage
      title="后台 · 文章管理"
      path="/admin/articles"
      member="B"
      responsibilities="负责后台文章管理列表占位；后续提供文章增删改查入口（本阶段仅占位）。"
    >
      <p>示例跳转：</p>
      <ul>
        <li><Link to="/admin/editor">写新文章</Link></li>
        <li><Link to="/admin/editor/demo-1">编辑示例文章 demo-1</Link></li>
      </ul>
    </PlaceholderPage>
  )
}
