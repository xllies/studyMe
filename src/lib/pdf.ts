const MAX_CHARS = 50_000

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const pdfParse = (await import('pdf-parse')).default
  const data = await pdfParse(buffer)
  const text = data.text.trim()
  if (text.length > MAX_CHARS) {
    return text.slice(0, MAX_CHARS) + '\n\n[Document truncated at 50,000 characters]'
  }
  return text
}

export async function extractTextFromFile(
  buffer: Buffer,
  filename: string
): Promise<{ text: string; pageCount?: number }> {
  const isPDF = filename.toLowerCase().endsWith('.pdf')

  if (isPDF) {
    const pdfParse = (await import('pdf-parse')).default
    const data = await pdfParse(buffer)
    let text = data.text.trim()
    if (text.length > MAX_CHARS) {
      text = text.slice(0, MAX_CHARS) + '\n\n[Document truncated at 50,000 characters]'
    }
    return { text, pageCount: data.numpages }
  }

  // Plain text
  let text = buffer.toString('utf-8').trim()
  if (text.length > MAX_CHARS) {
    text = text.slice(0, MAX_CHARS) + '\n\n[Document truncated at 50,000 characters]'
  }
  return { text }
}
