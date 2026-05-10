import type { TextParagraph, Callout } from '@/lib/types'

function parseInline(text: string): JSX.Element {
  const parts: JSX.Element[] = []
  let i = 0, key = 0

  while (i < text.length) {
    // Bold: **...**
    if (text[i] === '*' && text[i + 1] === '*') {
      const end = text.indexOf('**', i + 2)
      if (end !== -1) {
        parts.push(<strong key={key++} style={{ color: 'var(--ink)', fontWeight: 600 }}>{text.slice(i + 2, end)}</strong>)
        i = end + 2; continue
      }
    }
    // Italic: *...*
    if (text[i] === '*') {
      const end = text.indexOf('*', i + 1)
      if (end !== -1) {
        parts.push(<em key={key++}>{text.slice(i + 1, end)}</em>)
        i = end + 1; continue
      }
    }
    // Code: `...`
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1)
      if (end !== -1) {
        parts.push(
          <code key={key++} style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--mono-base)', background: 'var(--card)', padding: '1px 4px', borderRadius: 3, color: 'var(--accent)' }}>
            {text.slice(i + 1, end)}
          </code>
        )
        i = end + 1; continue
      }
    }
    // Accumulate plain text
    let j = i + 1
    while (j < text.length && text[j] !== '*' && text[j] !== '`') j++
    parts.push(<span key={key++}>{text.slice(i, j)}</span>)
    i = j
  }

  return <>{parts}</>
}

interface TextColumnProps {
  paragraphs: TextParagraph[]
  callout?: Callout
}

export default function TextColumn({ paragraphs, callout }: TextColumnProps) {
  return (
    <div className="flex flex-col gap-4">
      {paragraphs.map((p, i) => (
        <p
          key={i}
          className="leading-relaxed"
          style={{ fontSize: 'var(--text-base)', color: 'var(--body)' }}
        >
          {parseInline(p.text)}
        </p>
      ))}
      {callout && (
        <div
          className="rounded-[var(--radius)] border-l-4 px-4 py-3"
          style={{
            borderLeftColor: 'var(--accent)',
            background: 'var(--accent-soft)',
          }}
        >
          <span className="tag" style={{ color: 'var(--accent)' }}>{callout.label}</span>
          <p className="mt-1 text-[var(--text-sm)] text-[var(--body)]">{callout.text}</p>
        </div>
      )}
    </div>
  )
}
