'use client'

import { useState, useMemo } from 'react'
import Panel from '@/components/ui/Panel'
import HUDBox from '@/components/ui/HUDBox'
import SliderRow from '@/components/ui/SliderRow'
import type { SliderFormulaWidget } from '@/lib/types'

function evalFormula(formula: string, values: Record<string, number>): number {
  let expr = formula
  for (const [id, val] of Object.entries(values)) {
    expr = expr.replaceAll(id, String(val))
  }
  const sanitized = expr.replace(/Math\.\w+\([^)]*\)/g, '0')
  if (!/^[\d\s+\-*/.(),%]+$/.test(sanitized)) return 0
  try {
    // eslint-disable-next-line no-new-func
    return new Function(`return ${expr}`)() as number
  } catch {
    return 0
  }
}

export default function SliderFormula({ config }: { config: SliderFormulaWidget['config'] }) {
  const initialValues = useMemo(() => {
    const v: Record<string, number> = {}
    config.sliders.forEach(s => { v[s.id] = s.defaultValue })
    return v
  }, [config.sliders])

  const [values, setValues] = useState(initialValues)

  function setSlider(id: string, val: number) {
    setValues(prev => ({ ...prev, [id]: val }))
  }

  const outputs = useMemo(() => {
    return config.outputs.map(o => ({
      ...o,
      computed: evalFormula(o.formula, values),
    }))
  }, [config.outputs, values])

  const readout = useMemo(() => {
    if (!config.readoutTemplate) return ''
    let t = config.readoutTemplate
    outputs.forEach(o => {
      t = t.replaceAll(`{${o.id}}`, o.computed.toFixed(2))
    })
    return t
  }, [config.readoutTemplate, outputs])

  return (
    <Panel label="Interactive formula" readout={readout || undefined}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          {config.sliders.map(slider => (
            <SliderRow
              key={slider.id}
              label={slider.label}
              min={slider.min}
              max={slider.max}
              step={slider.step ?? 1}
              value={values[slider.id]}
              unit={slider.unit}
              onChange={val => setSlider(slider.id, val)}
            />
          ))}
        </div>
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(outputs.length, 2)}, 1fr)` }}>
          {outputs.map(o => (
            <HUDBox
              key={o.id}
              label={o.label}
              value={o.computed}
              unit={o.unit}
              color={o.color ?? 'accent'}
            />
          ))}
        </div>
      </div>
    </Panel>
  )
}
