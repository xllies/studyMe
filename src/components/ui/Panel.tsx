interface PanelProps {
  label?: string
  readout?: string
  children: React.ReactNode
  className?: string
}

export default function Panel({ label, readout, children, className = '' }: PanelProps) {
  return (
    <div
      className={`theme-card rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] overflow-hidden transition-all duration-200 ${className}`}
    >
      {(label || readout) && (
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface)]">
          {label && (
            <span className="tag" style={{ color: 'var(--muted)' }}>{label}</span>
          )}
          {readout && (
            <span className="font-mono text-[var(--mono-sm)] text-[var(--accent)] uppercase tracking-widest">
              {readout}
            </span>
          )}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  )
}
