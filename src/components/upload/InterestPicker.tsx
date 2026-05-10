'use client'

import { useState, KeyboardEvent } from 'react'
import { X, Plus } from 'lucide-react'

const PRESET_INTERESTS = [
  'Gaming', 'Netflix / TV', 'Sports', 'Cooking', 'Music',
  'Social Media', 'Nature', 'Technology', 'Daily Life', 'Business',
]

interface InterestPickerProps {
  interests: string[]
  onChange: (interests: string[]) => void
}

export default function InterestPicker({ interests, onChange }: InterestPickerProps) {
  const [customInput, setCustomInput] = useState('')

  function toggle(interest: string) {
    if (interests.includes(interest)) {
      onChange(interests.filter(i => i !== interest))
    } else {
      onChange([...interests, interest])
    }
  }

  function addCustom() {
    const val = customInput.trim()
    if (val && !interests.includes(val)) {
      onChange([...interests, val])
    }
    setCustomInput('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      addCustom()
    }
  }

  function removeInterest(interest: string) {
    onChange(interests.filter(i => i !== interest))
  }

  const customInterests = interests.filter(i => !PRESET_INTERESTS.includes(i))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {PRESET_INTERESTS.map(interest => {
          const selected = interests.includes(interest)
          return (
            <button
              key={interest}
              onClick={() => toggle(interest)}
              className="px-4 py-2 rounded-full border text-[var(--text-sm)] font-medium transition-all duration-150"
              style={{
                background: selected ? 'var(--accent)' : 'var(--surface)',
                borderColor: selected ? 'var(--accent)' : 'var(--border)',
                color: selected ? '#fff' : 'var(--body)',
              }}
            >
              {interest}
            </button>
          )
        })}
        {customInterests.map(interest => (
          <div
            key={interest}
            className="flex items-center gap-1 px-3 py-2 rounded-full border text-[var(--text-sm)] font-medium"
            style={{
              background: 'var(--accent)',
              borderColor: 'var(--accent)',
              color: '#fff',
            }}
          >
            {interest}
            <button
              onClick={() => removeInterest(interest)}
              className="ml-1 hover:opacity-70"
              aria-label={`Remove ${interest}`}
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Add your own interest..."
          value={customInput}
          onChange={e => setCustomInput(e.target.value)}
          onKeyDown={onKeyDown}
          className="flex-1"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--text-sm)',
            padding: '8px 12px',
            outline: 'none',
          }}
        />
        <button
          onClick={addCustom}
          disabled={!customInput.trim()}
          className="flex items-center gap-1 px-4 py-2 rounded-[var(--radius-sm)] border text-[var(--text-sm)] font-medium transition-all disabled:opacity-40"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--body)',
          }}
        >
          <Plus size={14} />
          Add
        </button>
      </div>
    </div>
  )
}
