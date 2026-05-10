type SectionType = 'concept' | 'connection'

interface SectionHeaderProps {
  type: SectionType
  heading: string
}

const typeConfig = {
  concept: {
    label: 'Concept',
    bg: 'var(--concept-soft)',
    color: 'var(--concept)',
  },
  connection: {
    label: 'Connection',
    bg: 'var(--connect-soft)',
    color: 'var(--connect)',
  },
}

export default function SectionHeader({ type, heading }: SectionHeaderProps) {
  const config = typeConfig[type]
  return (
    <div className="flex items-center gap-3 mb-6">
      <span
        className="tag px-2 py-1 rounded-[var(--radius-sm)] whitespace-nowrap"
        style={{ background: config.bg, color: config.color }}
      >
        {config.label}
      </span>
      <h2
        className="text-[var(--text-xl)] leading-tight"
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 500,
          color: 'var(--ink)',
        }}
      >
        {heading}
      </h2>
    </div>
  )
}
