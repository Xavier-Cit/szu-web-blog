import styles from './MarkdownPreview.module.css'
import { renderMarkdown } from '../utils/markdown'

interface MarkdownPreviewProps {
  source: string
  emptyText?: string
}

/** 编辑器实时预览：基于轻量渲染器输出 React 节点，无 XSS 风险 */
export default function MarkdownPreview({
  source,
  emptyText = '暂无内容，在左侧输入 Markdown 试试',
}: MarkdownPreviewProps) {
  if (!source.trim()) {
    return <p className={styles.empty}>{emptyText}</p>
  }

  return <div className={styles.preview}>{renderMarkdown(source)}</div>
}
