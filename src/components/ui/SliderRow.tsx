'use client'

interface SliderRowProps {
  label: string
  min: number
  max: number
  step?: number
  value: number
  unit?: string
  onChange: (value: number) => void
}

export default function SliderRow({
  label,
  min,
  max,
  step = 1,
  value,
  unit,
  onChange,
}: SliderRowProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[var(--text-sm)] text-[var(--body)]">{label}</span>
        <span className="font-mono text-[var(--mono-base)] text-[var(--accent)] font-medium">
          {value}
          {unit && <span className="text-[var(--muted)] ml-0.5">{unit}</span>}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${((value - min) / (max - min)) * 100}%, var(--border-hi) ${((value - min) / (max - min)) * 100}%, var(--border-hi) 100%)`,
        }}
      />
      <div className="flex justify-between">
        <span className="tag text-[var(--muted)]">{min}{unit}</span>
        <span className="tag text-[var(--muted)]">{max}{unit}</span>
      </div>
    </div>
  )
}
