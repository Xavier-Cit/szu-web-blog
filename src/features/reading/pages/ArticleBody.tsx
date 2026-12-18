import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import styles from './Reading.module.css'

interface Heading {
  id: string
  text: string
  level: number
}
export default function ArticleBody({ content }: { content: string }) {
  const [headings, setHeadings] = useState<Heading[]>([])
  const { hash } = useLocation()
  // 从实际渲染的标题生成目录，忽略代码块中的 #，同名标题按顺序区分。
  const collect = useCallback((root: HTMLDivElement | null) => {
    if (!root) return
    setHeadings(
      Array.from(root.querySelectorAll('h1,h2,h3,h4,h5,h6'), (el, index) => {
        el.id = 'section-' + (index + 1)
        return {
          id: el.id,
          text: el.textContent?.trim() || '未命名章节',
          level: Number(el.tagName[1]),
        }
      }),
    )
  }, [])
  useEffect(() => {
    const target = headings.find((h) => '#' + h.id === hash)
    if (target) document.getElementById(target.id)?.scrollIntoView()
  }, [hash, headings])
  const firstLevel = Math.min(...headings.map((h) => h.level))
  return (
    <div className={styles.layout}>
      {headings.length > 0 && (
        <nav className={styles.toc} aria-label="文章目录">
          <strong>目录</strong>
          {headings.map((h) => (
            <Link key={h.id} to={'#' + h.id} style={{ paddingLeft: h.level - firstLevel + 'em' }}>
              {h.text}
            </Link>
          ))}
        </nav>
      )}
      <div className={styles.body} ref={collect}>
        <Markdown remarkPlugins={[remarkGfm]} skipHtml>
          {content}
        </Markdown>
      </div>
    </div>
  )
}
