import type { ReactNode } from 'react'

/**
 * 轻量 Markdown 渲染（仅用于后台编辑器实时预览）。
 *
 * 直接输出 React 节点而非 HTML 字符串，天然避免 XSS，不引入额外依赖；
 * 支持标题、段落、加粗 / 斜体 / 删除线、行内代码、代码块、引用、有序 / 无序列表、链接与分割线。
 * 前台阅读页的完整 Markdown 渲染与 TOC 由成员 A 的 reading 模块负责。
 */

const INLINE_PATTERN =
  /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|~~[^~]+~~)/

function safeHref(raw: string): string | null {
  const url = raw.trim()
  return /^https?:\/\//i.test(url) ? url : null
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_PATTERN)

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`
    if (!part) return null

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={key}>{part.slice(1, -1)}</code>
    }

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (linkMatch) {
      const label = linkMatch[1]
      const href = safeHref(linkMatch[2])
      if (!href) return <span key={key}>{label}</span>
      return (
        <a key={key} href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      )
    }

    if (
      (part.startsWith('**') && part.endsWith('**') && part.length > 4) ||
      (part.startsWith('__') && part.endsWith('__') && part.length > 4)
    ) {
      return <strong key={key}>{renderInline(part.slice(2, -2), key)}</strong>
    }

    if (part.startsWith('~~') && part.endsWith('~~') && part.length > 4) {
      return <del key={key}>{renderInline(part.slice(2, -2), key)}</del>
    }

    if (
      (part.startsWith('*') && part.endsWith('*') && part.length > 2) ||
      (part.startsWith('_') && part.endsWith('_') && part.length > 2)
    ) {
      return <em key={key}>{renderInline(part.slice(1, -1), key)}</em>
    }

    return <span key={key}>{part}</span>
  })
}

const BLOCK_START = /^(#{1,6}\s|```|>\s?|[-*+]\s+|\d+\.\s+|-{3,}$|\*{3,}$|_{3,}$)/

function renderParagraph(lines: string[], key: string): ReactNode {
  const nodes: ReactNode[] = []
  lines.forEach((line, index) => {
    if (index > 0) nodes.push(<br key={`${key}-br-${index}`} />)
    nodes.push(...renderInline(line, `${key}-l-${index}`))
  })
  return <p key={key}>{nodes}</p>
}

function renderBlocks(source: string, keyPrefix = 'b'): ReactNode[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0
  let blockIndex = 0
  const nextKey = () => `${keyPrefix}-${blockIndex++}`

  while (index < lines.length) {
    const line = lines[index]

    if (!line.trim()) {
      index += 1
      continue
    }

    // 代码块
    const fence = /^```(\w*)\s*$/.exec(line.trim())
    if (fence) {
      const codeLines: string[] = []
      index += 1
      while (index < lines.length && lines[index].trim() !== '```') {
        codeLines.push(lines[index])
        index += 1
      }
      index += 1
      blocks.push(
        <pre key={nextKey()}>
          <code data-language={fence[1] || undefined}>{codeLines.join('\n')}</code>
        </pre>,
      )
      continue
    }

    // 标题
    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      const level = heading[1].length
      const content = renderInline(heading[2].trim(), nextKey())
      if (level === 1) blocks.push(<h1 key={nextKey()}>{content}</h1>)
      else if (level === 2) blocks.push(<h2 key={nextKey()}>{content}</h2>)
      else if (level === 3) blocks.push(<h3 key={nextKey()}>{content}</h3>)
      else blocks.push(<h4 key={nextKey()}>{content}</h4>)
      index += 1
      continue
    }

    // 分割线
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      blocks.push(<hr key={nextKey()} />)
      index += 1
      continue
    }

    // 引用
    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = []
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^>\s?/, ''))
        index += 1
      }
      blocks.push(
        <blockquote key={nextKey()}>{renderBlocks(quoteLines.join('\n'), nextKey())}</blockquote>,
      )
      continue
    }

    // 无序列表
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*+]\s+/, ''))
        index += 1
      }
      blocks.push(
        <ul key={nextKey()}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `${blockIndex}-${itemIndex}`)}</li>
          ))}
        </ul>,
      )
      continue
    }

    // 有序列表
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+\.\s+/, ''))
        index += 1
      }
      blocks.push(
        <ol key={nextKey()}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `${blockIndex}-${itemIndex}`)}</li>
          ))}
        </ol>,
      )
      continue
    }

    // 段落：收集到空行或下一个块级语法之前
    const paragraphLines: string[] = [line]
    index += 1
    while (index < lines.length && lines[index].trim() && !BLOCK_START.test(lines[index])) {
      paragraphLines.push(lines[index])
      index += 1
    }
    blocks.push(renderParagraph(paragraphLines, nextKey()))
  }

  return blocks
}

/** 将 Markdown 源码渲染为 React 节点 */
export function renderMarkdown(source: string): ReactNode[] {
  return renderBlocks(source)
}
