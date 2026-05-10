type HUDColor = 'accent' | 'concept' | 'connect' | 'success' | 'danger'

interface HUDBoxProps {
  label: string
  value: string | number
  unit?: string
  color?: HUDColor
}

const colorMap: Record<HUDColor, string> = {
  accent: 'var(--accent)',
  concept: 'var(--concept)',
  connect: 'var(--connect)',
  success: 'var(--success)',
  danger: 'var(--danger)',
}

export default function HUDBox({ label, value, unit, color = 'accent' }: HUDBoxProps) {
  const c = colorMap[color]
  return (
    <div
      className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-3 flex flex-col gap-1 relative overflow-hidden"
    >
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5"
        style={{ background: c }}
      />
      <span className="tag text-[var(--muted)]">{label}</span>
      <div className="flex items-baseline gap-1">
        <span
          className="font-mono text-2xl font-bold leading-none"
          style={{ color: c, fontSize: 'clamp(18px, 3vw, 28px)' }}
        >
          {typeof value === 'number' ? value.toFixed(2) : value}
        </span>
        {unit && (
          <span className="tag text-[var(--muted)]">{unit}</span>
        )}
      </div>
    </div>
  )
}
