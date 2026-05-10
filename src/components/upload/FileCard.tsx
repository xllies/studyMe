'use client'

import { X, FileText } from 'lucide-react'
import type { UploadedFile, DocumentType } from '@/lib/types'

interface FileCardProps {
  file: UploadedFile
  onTypeChange: (id: string, type: DocumentType) => void
  onRemove: (id: string) => void
}

const TYPE_OPTIONS: { value: DocumentType; label: string }[] = [
  { value: 'lecture', label: 'Lecture' },
  { value: 'test', label: 'Test / Exam' },
  { value: 'example', label: 'Example' },
]

const borderColors: Record<DocumentType, string> = {
  lecture: 'var(--concept)',
  test: 'var(--accent)',
  example: 'var(--connect)',
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileCard({ file, onTypeChange, onRemove }: FileCardProps) {
  return (
    <div
      className="flex items-center gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 pl-4 relative overflow-hidden"
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ background: borderColors[file.type] }}
      />
      <FileText size={18} className="shrink-0" style={{ color: 'var(--muted)' }} />
      <div className="flex-1 min-w-0">
        <p className="text-[var(--text-sm)] text-[var(--ink)] font-medium truncate">{file.name}</p>
        <p className="tag text-[var(--muted)]">
          {formatSize(file.size)}
          {file.pageCount ? ` · ${file.pageCount} pages` : ''}
        </p>
      </div>
      <select
        value={file.type}
        onChange={e => onTypeChange(file.id, e.target.value as DocumentType)}
        className="text-[var(--text-sm)] py-1 pl-2 pr-6 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] text-[var(--ink)] cursor-pointer"
        style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)' }}
      >
        {TYPE_OPTIONS.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <button
        onClick={() => onRemove(file.id)}
        className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-[var(--danger-soft)] transition-colors shrink-0"
        style={{ color: 'var(--muted)' }}
        aria-label="Remove file"
      >
        <X size={14} />
      </button>
    </div>
  )
}
