interface FormulaBoxProps {
  formula: string
  caption?: string
}

export default function FormulaBox({ formula, caption }: FormulaBoxProps) {
  return (
    <div
      className="rounded-[var(--radius)] border border-[var(--border-hi)] bg-[var(--surface)] p-4 text-center my-4"
      style={{ boxShadow: 'var(--glow)' }}
    >
      <p
        className="font-mono text-[var(--text-lg)] text-[var(--ink)] tracking-wide leading-relaxed"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        {formula}
      </p>
      {caption && (
        <p className="tag text-[var(--muted)] mt-2">{caption}</p>
      )}
    </div>
  )
}
