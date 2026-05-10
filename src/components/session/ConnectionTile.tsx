import type { ConnectionTile as ConnectionTileType } from '@/lib/types'

export default function ConnectionTile({ tile }: { tile: ConnectionTileType }) {
  return (
    <div
      className="flex items-start gap-3 p-3 rounded-[var(--radius-sm)] border border-[var(--border)]"
      style={{ background: 'var(--connect-soft)' }}
    >
      <span className="text-2xl leading-none mt-0.5 shrink-0">{tile.icon}</span>
      <div>
        <p
          className="font-semibold text-[var(--text-sm)]"
          style={{ color: 'var(--connect)' }}
        >
          {tile.name}
        </p>
        <p className="text-[var(--text-sm)] text-[var(--body)] mt-0.5 leading-snug">
          {tile.description}
        </p>
      </div>
    </div>
  )
}
