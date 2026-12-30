import { validateIdentifier, type Result } from './validateIdentifier'

export function statusOf(row: Result) {
  return {
    valid: !row.issues.some(issue => issue.category !== 'warning'),
    needsReview: row.issues.some(issue => issue.category === 'warning'),
  }
}

function normalize(line: string): string {
  let start = 0
  let end = line.length
  while (start < end && (line[start] === ' ' || line[start] === '\t')) start++
  while (end > start && (line[end - 1] === ' ' || line[end - 1] === '\t')) end--
  return line.slice(start, end).replace(/[a-z]/g, letter => letter.toUpperCase())
}

function processLine(original: string, normalized: string, lineNumber: number, year: number) {
  // Bound the preview and positional checks while counting the full line.
  const characters: string[] = []
  let length = 0
  for (const char of normalized) {
    if (length < 80) characters.push(char)
    length++
  }
  const preview = characters.join('')
  return {
    lineNumber, original, normalized, length, preview,
    ...validateIdentifier(characters, length, year, normalized),
  }
}

export function processBatch(input: string, currentYear: number) {
  const rows: ReturnType<typeof processLine>[] = []
  let invalid = 0
  let needsReview = 0
  input.split(/\r\n?|\n/).forEach((original, index) => {
    const normalized = normalize(original)
    if (!normalized) return
    const row = processLine(original, normalized, index + 1, currentYear)
    rows.push(row)
    const status = statusOf(row)
    if (!status.valid) invalid++
    if (status.needsReview) needsReview++
  })
  const total = rows.length
  return { rows, summary: { total, valid: total - invalid, invalid, needsReview } }
}
