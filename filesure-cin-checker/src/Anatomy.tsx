// Presentation only. Segments are sliced from the already-validated text using the
// same 1-based positions the domain reports, so this adds no parsing rules of its own.
export interface Segment {
  label: string
  value: string
  from: number
  to: number
  faulty?: boolean
}

const CIN_PARTS: [string, number, number][] = [
  ['Listing', 1, 1], ['Industry', 2, 6], ['State', 7, 8],
  ['Year', 9, 12], ['Type', 13, 15], ['Number', 16, 21],
]
const LLPIN_PARTS: [string, number, number][] = [
  ['Prefix', 1, 3], ['Separator', 4, 4], ['Serial', 5, 8],
]

/** Returns segments only when the text is the exact length the shape requires,
 *  because a shifted boundary would label the wrong characters. */
export function segmentsFor(text: string, kind: string, faultyPositions: number[] = []): Segment[] | null {
  const parts = kind === 'CIN' && text.length === 21 ? CIN_PARTS
    : kind === 'LLPIN' && text.length === 8 ? LLPIN_PARTS
      : null
  if (!parts) return null
  return parts.map(([label, from, to]) => ({
    label, from, to,
    value: text.slice(from - 1, to),
    faulty: faultyPositions.some(position => position >= from && position <= to),
  }))
}

export function Anatomy({ segments, lineNumber }: { segments: Segment[], lineNumber: number }) {
  return <ol className="anatomy" aria-label={'Identifier segments on line ' + lineNumber}>
    {segments.map(segment =>
      <li key={segment.label} className={segment.faulty ? 'faulty' : undefined}>
        <span className="seg-label">{segment.label}</span>
        <span className="seg-value">{segment.value}</span>
        <span className="seg-pos">
          {segment.from === segment.to ? segment.from : segment.from + '\u2013' + segment.to}
        </span>
        {segment.faulty && <span className="sr-only">has an error</span>}
      </li>
    )}
  </ol>
}
