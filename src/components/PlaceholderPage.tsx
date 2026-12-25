import type { ReactNode } from 'react'

type Member = 'A' | 'B' | 'C' | 'D'

const memberLabels: Record<Member, string> = {
  A: '阅读模块',
  B: '编辑与鉴权模块',
  C: '发现模块 / 公共组件',
  D: '互动模块 / 测试',
}

interface PlaceholderPageProps {
  title: string
  path: string
  member: Member
  responsibilities: string
  children?: ReactNode
}

// A 提供的临时脚手架组件：统一渲染占位页卡片，后续可由 C 的基础组件体系替换。
export default function PlaceholderPage({
  title,
  path,
  member,
  responsibilities,
  children,
}: PlaceholderPageProps) {
  return (
    <article className="placeholder-card">
      <span className="placeholder-card__badge">占位页 · 成员 {member}</span>
      <h1>{title}</h1>
      <dl className="placeholder-card__meta">
        <dt>当前路由</dt>
        <dd>
          <code>{path}</code>
        </dd>
        <dt>负责成员</dt>
        <dd>
          成员 {member}（{memberLabels[member]}）
        </dd>
        <dt>规划职责</dt>
        <dd>{responsibilities}</dd>
      </dl>
      {children ? <div className="placeholder-card__extra">{children}</div> : null}
    </article>
  )
}
