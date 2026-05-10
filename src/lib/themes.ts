import type { ThemeName } from './types'

export interface ThemeDef {
  name: ThemeName
  label: string
  description: string
  preview: {
    bg: string
    surface: string
    accent: string
    ink: string
    concept: string
    connect: string
  }
  fonts: string[]
}

export const THEMES: ThemeDef[] = [
  {
    name: 'clean',
    label: 'Clean',
    description: 'Warm minimal, paper-like. Modern and breathtaking.',
    preview: {
      bg: '#F4F1EA',
      surface: '#FFFFFF',
      accent: '#E8654A',
      ink: '#14110D',
      concept: '#1E3A8A',
      connect: '#B45309',
    },
    fonts: ['Fraunces', 'Jost', 'JetBrains+Mono'],
  },
  {
    name: 'futuristic',
    label: 'Futuristic',
    description: 'Dark HUD aesthetic. Glowing cyan, grid lines.',
    preview: {
      bg: '#030B17',
      surface: '#071020',
      accent: '#00C4FF',
      ink: '#D0E8FF',
      concept: '#00C4FF',
      connect: '#9D4EDD',
    },
    fonts: ['Exo+2', 'Jost', 'Space+Mono'],
  },
  {
    name: 'playful',
    label: 'Playful',
    description: 'Colorful, bouncy, rounded. High energy learning.',
    preview: {
      bg: '#FFF8F0',
      surface: '#FFFFFF',
      accent: '#FF6B35',
      ink: '#2D1B0E',
      concept: '#7C3AED',
      connect: '#059669',
    },
    fonts: ['Baloo+2', 'Nunito', 'Fira+Code'],
  },
  {
    name: 'focus',
    label: 'Focus',
    description: 'Muted dark. Low contrast, easy on the eyes.',
    preview: {
      bg: '#1A1A2E',
      surface: '#222240',
      accent: '#A78BFA',
      ink: '#E0DFE8',
      concept: '#A78BFA',
      connect: '#60A5FA',
    },
    fonts: ['Outfit', 'JetBrains+Mono'],
  },
]

export function getAllFontFamilies(): string[] {
  const all = new Set<string>()
  THEMES.forEach(t => t.fonts.forEach(f => all.add(f)))
  return Array.from(all)
}

export function buildGoogleFontsUrl(): string {
  const families = [
    'Fraunces:ital,opsz,wght@0,9..144,200;0,9..144,300;0,9..144,400;1,9..144,300',
    'Jost:wght@300;400;500;600',
    'JetBrains+Mono:wght@400;500',
    'Exo+2:wght@300;400;500;600',
    'Space+Mono:wght@400;700',
    'Baloo+2:wght@400;500;600;700',
    'Nunito:wght@300;400;500;600',
    'Fira+Code:wght@400;500',
    'Outfit:wght@300;400;500;600',
  ]
  const params = families.map(f => `family=${f}`).join('&')
  return `https://fonts.googleapis.com/css2?${params}&display=swap`
}
