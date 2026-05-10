import type { Section } from '@/lib/types'
import SectionHeader from '@/components/ui/SectionHeader'
import TextColumn from './TextColumn'
import ConnectionTile from './ConnectionTile'
import WidgetRouter from '@/components/widgets/WidgetRouter'

export default function SectionRenderer({ section }: { section: Section }) {
  const hasWidget = !!section.widget
  const tiles = section.connectionTiles ?? []

  return (
    <div className="py-12 border-t border-[var(--border)]" style={{ marginTop: 'var(--section-gap)' }}>
      <SectionHeader type={section.type} heading={section.heading} />
      <div className={hasWidget ? 'section-body' : ''}>
        <div>
          <TextColumn paragraphs={section.paragraphs} callout={section.callout ?? undefined} />
          {tiles.length > 0 && (
            <div className="grid grid-cols-1 gap-2 mt-6 sm:grid-cols-2">
              {tiles.map((tile, i) => (
                <ConnectionTile key={i} tile={tile} />
              ))}
            </div>
          )}
        </div>
        {hasWidget && <WidgetRouter widget={section.widget!} />}
      </div>
    </div>
  )
}
