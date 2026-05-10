'use client'

import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { THEMES } from '@/lib/themes'
import type { ThemeName } from '@/lib/types'

interface ThemePickerProps {
  selected: ThemeName
  onChange: (theme: ThemeName) => void
}

const themeDescriptions: Record<string, { emoji: string; mood: string }> = {
  clean: { emoji: '☕', mood: 'Warm editorial' },
  futuristic: { emoji: '🤖', mood: 'Cyberpunk HUD' },
  playful: { emoji: '🎉', mood: 'Joyful & bouncy' },
  focus: { emoji: '🌙', mood: 'Deep work mode' },
}

export default function ThemePicker({ selected, onChange }: ThemePickerProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {THEMES.map((theme, i) => {
        const isSelected = selected === theme.name
        const { emoji, mood } = themeDescriptions[theme.name]
        return (
          <motion.button
            key={theme.name}
            onClick={() => onChange(theme.name)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.35 }}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            whileTap={{ scale: 0.96 }}
            className="relative flex flex-col gap-3 p-4 text-left overflow-hidden"
            style={{
              background: theme.preview.bg,
              borderRadius: theme.name === 'futuristic' ? 4 : theme.name === 'playful' ? 20 : 12,
              border: isSelected
                ? `2px solid ${theme.preview.accent}`
                : `2px solid transparent`,
              boxShadow: isSelected
                ? `0 0 0 3px ${theme.preview.accent}22, 0 8px 24px ${theme.preview.accent}22`
                : theme.name === 'playful' && !isSelected
                ? '4px 4px 0 #E0CEB8'
                : theme.name === 'futuristic'
                ? `0 0 16px ${theme.preview.accent}11`
                : '0 2px 8px rgba(0,0,0,0.06)',
              transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Selected checkmark */}
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: theme.preview.accent }}
              >
                <Check size={10} color="#fff" strokeWidth={3} />
              </motion.div>
            )}

            {/* Color swatches */}
            <div className="flex gap-1.5">
              {[theme.preview.accent, theme.preview.concept, theme.preview.connect, theme.preview.surface].map((color, j) => (
                <div
                  key={j}
                  className="w-4 h-4 rounded-full"
                  style={{
                    background: color,
                    border: `1px solid ${theme.preview.ink}18`,
                  }}
                />
              ))}
            </div>

            {/* Emoji + name */}
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span style={{ fontSize: 16 }}>{emoji}</span>
                <p className="font-semibold text-sm" style={{ color: theme.preview.ink }}>
                  {theme.label}
                </p>
              </div>
              <p className="text-xs leading-snug" style={{ color: `${theme.preview.ink}88` }}>
                {mood}
              </p>
            </div>

            {/* Futuristic corner accent */}
            {theme.name === 'futuristic' && (
              <div
                className="absolute bottom-0 right-0 w-4 h-4"
                style={{
                  borderTop: `1px solid ${theme.preview.accent}`,
                  borderLeft: `1px solid ${theme.preview.accent}`,
                  clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                  background: theme.preview.accent,
                  opacity: 0.5,
                }}
              />
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
