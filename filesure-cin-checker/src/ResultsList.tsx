import { useSyncExternalStore } from 'react'
import { statusOf } from './domain/processBatch'
import { Anatomy, segmentsFor } from './Anatomy'
import { Icon } from './Icon'
import type { Batch } from './Results'

type Row = Batch['rows'][number]
const entities = { CIN: 'Company', LLPIN: 'LLP', UNKNOWN: 'Unknown' }
const columns = ['Entity', 'Listing', 'State / Territory', 'Year', 'Company type']
const narrow = window.matchMedia('(max-width: 959px)')
function subscribe(change: () => void) {
  narrow.addEventListener('change', change)
  return () => narrow.removeEventListener('change', change)
}

function Identifier({ row }: { row: Row }) {
  const { industry, registration, serial } = row.fields
  const { valid } = statusOf(row)
  // Bound the raw preview too, including lines padded with thousands of tabs.
  const clipped = row.original.length > 80 && Array.from(row.original.slice(0, 162)).length > 80
  return <>
    <bdi className="identifier" dir="ltr">{valid ? row.normalized : clipped ? row.preview : row.original}</bdi>
    {!valid && clipped && <small>Normalized preview · {row.length} {row.length === 1 ? 'character' : 'characters'}</small>}
    {!valid && <small className="field-source">Readable fields from input only · Unverified</small>}
    {industry && <small>Industry <code>{industry}</code></small>}
    {registration && <small>Registration <code>{registration}</code></small>}
    {serial && <small>Serial <code>{serial}</code></small>}
  </>
}

function Status({ row }: { row: Row }) {
  const { valid, needsReview } = statusOf(row)
  const structural = row.issues.some(issue => issue.category === 'structural')
  return <div className="badges">
    <span className={valid ? 'success' : 'error'}>
      <Icon name={valid ? 'check' : 'error'} />
      {valid ? 'Valid format' : structural ? 'Invalid format' : 'Invalid under supported rules'}
    </span>
    {needsReview && <span className="warning"><Icon name="warning" /> Needs review</span>}
  </div>
}

function Issues({ row }: { row: Row }) {
  return <ul className="issues" aria-label={'Issues on line ' + row.lineNumber}>
    {row.issues.map((issue, index) => {
      const warning = issue.category === 'warning'
      return <li className={warning ? 'warning' : 'error'} key={index}>
        <Icon name={warning ? 'warning' : 'error'} />
        <span><strong>{warning ? 'Warning' : 'Error'}</strong> · {issue.message}</span>
      </li>
    })}
  </ul>
}

function anatomyFor(row: Row) {
  // A length or separator fault shifts every boundary after it, so the slices would
  // label the wrong characters. Show segments only when the boundaries are trustworthy.
  const shifted = row.issues.some(issue =>
    issue.category === 'structural' && (issue.field === 'identifier' || issue.field === 'separator'))
  if (shifted) return null
  const faulty = row.issues.map(issue => issue.position).filter((p): p is number => typeof p === 'number')
  return segmentsFor(row.normalized, row.kind, faulty)
}

function ResultRow({ row, mobile }: { row: Row, mobile: boolean }) {
  const { fields, lineNumber } = row
  const segments = anatomyFor(row)
  const details = [entities[row.kind], fields.listing, fields.state, fields.year, fields.companyType]
    .map((value, index) => ({
      label: columns[index],
      content: <>{value ?? 'Unavailable'}{index === 2 && fields.stateNote && <small>{fields.stateNote}</small>}</>,
    }))

  if (mobile) return <article className="result-card">
    <div className="card-title"><h3>Line {lineNumber}</h3><Status row={row} /></div>
    <Identifier row={row} />
    <dl>{details.map(({ label, content }) =>
      <div key={label}><dt>{label}</dt><dd>{content}</dd></div>
    )}</dl>
    {segments && <Anatomy segments={segments} lineNumber={lineNumber} />}
    {row.issues.length > 0 && <Issues row={row} />}
  </article>

  return <tbody>
    <tr>
      <th scope="row">{lineNumber}</th>
      <td><Identifier row={row} /></td>
      <td><Status row={row} /></td>
      {details.map(({ label, content }) => <td key={label}>{content}</td>)}
    </tr>
    {segments && <tr className="anatomy-row"><td colSpan={8}>
      <Anatomy segments={segments} lineNumber={lineNumber} />
    </td></tr>}
    {row.issues.length > 0 && <tr><td colSpan={8}><Issues row={row} /></td></tr>}
  </tbody>
}

export function ResultsList({ rows }: { rows: Row[] }) {
  const mobile = useSyncExternalStore(subscribe, () => narrow.matches)
  const entries = rows.map(row => <ResultRow key={row.lineNumber} row={row} mobile={mobile} />)
  if (mobile) return <div className="cards">{entries}</div>
  return <div className="table-wrapper">
    <table>
      <caption className="sr-only">Checked identifiers by source line</caption>
      <thead><tr>
        {['Line', 'Identifier', 'Status', ...columns].map(label => <th key={label} scope="col">{label}</th>)}
      </tr></thead>
      {entries}
    </table>
  </div>
}
