import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { KlearSession } from '@/lib/schemas'
import { SYSTEM_PROMPT, buildUserPrompt } from '@/lib/prompt'
import { extractTextFromFile } from '@/lib/pdf'
import type { DocumentInput } from '@/lib/types'

const MAX_FILES = 10
export const maxDuration = 120

function stripFences(raw: string): string {
  return raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .replace(/:\s*undefined/g, ': null')
    .trim()
}

// Trim to the last syntactically plausible point and close open braces/brackets.
// Handles the common Anthropic truncation case where output hit max_tokens
// mid-string or mid-object.
function repairTruncatedJson(raw: string): string {
  let s = raw.trim()

  // Walk the string to find the last position outside an unterminated string,
  // then close any still-open structures.
  const stack: string[] = []
  let inString = false
  let escape = false
  let lastSafe = -1

  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (escape) { escape = false; continue }
    if (ch === '\\' && inString) { escape = true; continue }
    if (ch === '"') { inString = !inString; continue }
    if (inString) continue

    if (ch === '{' || ch === '[') stack.push(ch)
    else if (ch === '}' || ch === ']') stack.pop()

    if (!inString) lastSafe = i
  }

  // If we ended inside a string, cut back to before the string opened.
  if (inString) {
    s = s.slice(0, lastSafe + 1)
    // Re-scan to rebuild stack on the trimmed version.
    return repairTruncatedJson(s)
  }

  // Strip trailing dangling tokens that can't stand alone:
  //   trailing comma, colon, or "key":  with no value.
  // Repeat until stable.
  let prev: string
  do {
    prev = s
    s = s.replace(/[,:]\s*$/, '')                 // trailing , or :
    s = s.replace(/"[^"\\]*"\s*:\s*$/, '')        // trailing  "key":
    s = s.replace(/,\s*$/, '')                    // any new trailing comma
    s = s.trimEnd()
  } while (s !== prev)

  // Close remaining open structures in reverse order.
  while (stack.length) {
    const open = stack.pop()
    s += open === '{' ? '}' : ']'
  }

  return s
}

// Best-effort cleanup so AI imperfections still validate
function sanitizeSession(parsed: unknown): unknown {
  if (!parsed || typeof parsed !== 'object') return parsed
  const obj = parsed as Record<string, unknown>

  // Default scalars
  obj.subtitle = obj.subtitle ?? ''
  obj.source = obj.source ?? 'Your documents'
  if (!Array.isArray(obj.interestTags)) obj.interestTags = []

  // Chapters: drop bad ones rather than failing entire response
  if (Array.isArray(obj.chapters)) {
    obj.chapters = (obj.chapters as Record<string, unknown>[])
      .filter(ch => ch && typeof ch === 'object' && Array.isArray(ch.sections) && ch.sections.length > 0)
      .map((ch, idx) => {
        ch.number = typeof ch.number === 'number' ? ch.number : idx + 1
        ch.title = ch.title ?? 'Chapter'
        ch.titleAccent = ch.titleAccent ?? ''
        ch.lede = ch.lede ?? ''
        // Sections: ensure paragraphs is array of {text}
        ch.sections = (ch.sections as Record<string, unknown>[]).map(s => {
          if (Array.isArray(s.paragraphs)) {
            s.paragraphs = (s.paragraphs as unknown[]).map(p =>
              typeof p === 'string' ? { text: p } : p
            )
          }
          if (s.callout === undefined) s.callout = null
          if (s.widget === undefined) s.widget = null
          if (s.connectionTiles === undefined) s.connectionTiles = null
          return s
        })
        return ch
      })
  }

  // ExamPrep cleanup
  if (obj.examPrep && typeof obj.examPrep === 'object') {
    const ep = obj.examPrep as Record<string, unknown>
    ep.titleAccent = ep.titleAccent ?? ''
    ep.lede = ep.lede ?? ''
    if (Array.isArray(ep.examples)) {
      ep.examples = (ep.examples as Record<string, unknown>[])
        .filter(e => e && typeof e === 'object' && Array.isArray(e.steps) && e.steps.length > 0)
        .map((e, idx) => {
          e.questionNumber = typeof e.questionNumber === 'number' ? e.questionNumber : idx + 1
          e.topic = e.topic ?? ''
          e.difficulty = e.difficulty ?? 'medium'
          e.approach = e.approach ?? ''
          e.steps = (e.steps as Record<string, unknown>[]).map(st => ({
            content: st.content ?? '',
            explanation: st.explanation ?? '',
          }))
          if (e.commonMistakes === undefined) e.commonMistakes = null
          if (e.widget === undefined) e.widget = null
          return e
        })
    }
  }

  return obj
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const interests = JSON.parse(formData.get('interests') as string) as string[]
    const theme = formData.get('theme') as string
    const meta: { filename: string; type: string }[] = JSON.parse(formData.get('meta') as string)

    const fileEntries = formData.getAll('files') as File[]
    if (fileEntries.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }
    if (fileEntries.length > MAX_FILES) {
      return NextResponse.json({ error: `Max ${MAX_FILES} files allowed` }, { status: 400 })
    }

    const documents: DocumentInput[] = []
    for (let i = 0; i < fileEntries.length; i++) {
      const file = fileEntries[i]
      const m = meta[i]
      const buf = Buffer.from(await file.arrayBuffer())
      const { text } = await extractTextFromFile(buf, file.name)
      if (!text.trim()) continue
      documents.push({
        filename: m?.filename ?? file.name,
        type: (m?.type ?? 'lecture') as DocumentInput['type'],
        text,
      })
    }

    if (documents.length === 0) {
      return NextResponse.json({ error: 'Could not extract text from any file' }, { status: 400 })
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const userPrompt = buildUserPrompt(documents, interests, theme)

    // SINGLE call — no retries to save tokens.
    // Prefill assistant turn with `{` so Claude can't preface with prose.
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 16000,
      temperature: 0.2,
      system: SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: userPrompt },
        { role: 'assistant', content: '{' },
      ],
    })
    const block = msg.content.find(b => b.type === 'text')
    if (!block || block.type !== 'text') {
      return NextResponse.json({ error: 'AI returned no text' }, { status: 500 })
    }

    const truncated = msg.stop_reason === 'max_tokens'
    // Re-attach the prefilled `{` that the API doesn't echo back.
    const raw = stripFences('{' + block.text)

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch (firstErr) {
      // Try to repair (mainly for truncation: close unclosed braces/brackets).
      try {
        parsed = JSON.parse(repairTruncatedJson(raw))
        console.warn('Generate: recovered via JSON repair', {
          truncated,
          inputTokens: msg.usage?.input_tokens,
          outputTokens: msg.usage?.output_tokens,
        })
      } catch (repairErr) {
        console.error('Generate: JSON parse failed', {
          truncated,
          firstErr: firstErr instanceof Error ? firstErr.message : firstErr,
          repairErr: repairErr instanceof Error ? repairErr.message : repairErr,
          inputTokens: msg.usage?.input_tokens,
          outputTokens: msg.usage?.output_tokens,
          tail: raw.slice(-500),
        })
        const userMsg = truncated
          ? 'AI response was cut off (output too long). Try fewer or shorter documents.'
          : 'AI returned invalid JSON. Try again.'
        return NextResponse.json({ error: userMsg }, { status: 422 })
      }
    }

    parsed = sanitizeSession(parsed)
    const result = KlearSession.safeParse(parsed)

    if (!result.success) {
      console.error('Validation failed:', result.error.issues.slice(0, 5))
      // Last-ditch: try to render whatever has at least 1 chapter
      const obj = parsed as Record<string, unknown>
      if (obj && Array.isArray(obj.chapters) && obj.chapters.length > 0) {
        // Force-cast: render with whatever we have
        return NextResponse.json({ session: obj, theme, partial: true })
      }
      return NextResponse.json(
        { error: 'AI output was incomplete. Try again with shorter documents.', details: result.error.issues.slice(0, 3) },
        { status: 422 }
      )
    }

    return NextResponse.json({ session: result.data, theme })
  } catch (err) {
    console.error('Generate error:', err)
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `Generation failed: ${msg}` }, { status: 500 })
  }
}
