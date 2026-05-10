'use client'

import { useRef, useState, DragEvent } from 'react'
import { Upload } from 'lucide-react'
import type { UploadedFile } from '@/lib/types'

interface FileUploaderProps {
  onFilesAdded: (files: UploadedFile[]) => void
  disabled?: boolean
}

const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export default function FileUploader({ onFilesAdded, disabled }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function processFiles(rawFiles: FileList | File[]) {
    const arr = Array.from(rawFiles)
    const valid: UploadedFile[] = []
    for (const file of arr) {
      if (file.size > MAX_SIZE) {
        alert(`"${file.name}" is too large (max 10 MB).`)
        continue
      }
      const ext = file.name.toLowerCase()
      if (!ext.endsWith('.pdf') && !ext.endsWith('.txt')) {
        alert(`"${file.name}" is not a supported file type (.pdf or .txt).`)
        continue
      }
      valid.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        name: file.name,
        size: file.size,
        type: 'lecture',
      })
    }
    if (valid.length > 0) onFilesAdded(valid)
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
    if (disabled) return
    processFiles(e.dataTransfer.files)
  }

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); if (!disabled) setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className="relative flex flex-col items-center justify-center gap-3 rounded-[var(--radius)] border-2 border-dashed p-10 cursor-pointer transition-all duration-200"
      style={{
        borderColor: dragging ? 'var(--accent)' : 'var(--border-hi)',
        background: dragging ? 'var(--accent-soft)' : 'var(--surface)',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      <div
        className="flex items-center justify-center w-12 h-12 rounded-full"
        style={{ background: 'var(--accent-soft)' }}
      >
        <Upload size={22} style={{ color: 'var(--accent)' }} />
      </div>
      <div className="text-center">
        <p className="text-[var(--ink)] font-medium">
          Drop files here or <span style={{ color: 'var(--accent)' }}>browse</span>
        </p>
        <p className="tag text-[var(--muted)] mt-1">
          PDF or TXT · max 10 MB · multiple files supported
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".pdf,.txt"
        className="hidden"
        onChange={e => e.target.files && processFiles(e.target.files)}
      />
    </div>
  )
}
