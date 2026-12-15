import { Link } from 'react-router-dom'
import PlaceholderPage from '../../../components/PlaceholderPage'
import { useReading } from '../../../store/readingStore'

export default function HomePage() {
  const { articleListState, activeArticleId } = useReading()

  return (
    <PlaceholderPage
      title="首页 · 文章列表"
      path="/"
      member="A"
      responsibilities="负责前台阅读模块骨架与文章列表占位；后续接入文章列表数据与分页（本阶段仅占位）。"
    >
      <p>示例跳转：</p>
      <ul>
        <li><Link to="/articles/demo-1">查看示例文章 demo-1</Link></li>
        <li><Link to="/articles/demo-2">查看示例文章 demo-2</Link></li>
      </ul>
      <p>
        阅读状态：<code>{articleListState.status}</code> ·
        文章数 <code>{articleListState.data?.length ?? 0}</code> ·
        当前文章 <code>{activeArticleId ?? '无'}</code>
      </p>
    </PlaceholderPage>
  )
}
