import { useId, useMemo, useState, type ReactNode } from 'react'
import { processBatch } from './domain/processBatch'
import { kolkataYear } from './utils/date'
import { Anatomy, segmentsFor } from './Anatomy'
import { Icon } from './Icon'

/* ------------------------------------------------------------------ preview */

const PREVIEW = 'L17110MH1973PLC019786'

/** The preview is produced by the real engine, so nothing here is hand-written data. */
export function PreviewCard() {
  const row = useMemo(() => processBatch(PREVIEW, kolkataYear()).rows[0]!, [])
  const segments = segmentsFor(row.normalized, row.kind) ?? []
  const { listing, state, year, companyType, industry, registration } = row.fields

  return <div className="preview" role="group" aria-labelledby="preview-title">
    <p className="caps" id="preview-title">What you get back</p>

    <p className="preview-id"><code>{row.normalized}</code></p>
    <Anatomy segments={segments} lineNumber={row.lineNumber} />

    <dl className="preview-fields">
      <div><dt>Entity</dt><dd>Company</dd></div>
      <div><dt>Listing</dt><dd>{listing}</dd></div>
      <div><dt>State</dt><dd>{state}</dd></div>
      <div><dt>Year</dt><dd>{year}</dd></div>
      <div><dt>Type</dt><dd>{companyType}</dd></div>
      <div><dt>Industry</dt><dd><code>{industry}</code></dd></div>
      <div><dt>Registration</dt><dd><code>{registration}</code></dd></div>
    </dl>

    <p className="preview-foot">
      Structure only. Whether this company exists or is active is a question for the MCA register.
    </p>
  </div>
}

/* ------------------------------------------------------------- what you get */

const benefits = [
  {
    icon: 'list' as const, title: 'A whole column at once',
    body: 'Paste straight from a spreadsheet, one identifier per line. Every line comes back with its original line number, so you can walk the results and your source side by side.',
  },
  {
    icon: 'segments' as const, title: 'Each field, pulled apart',
    body: 'Listing flag, industry code, state or territory, year of incorporation, company type and registration number — read out of the identifier and labelled, for CINs and LLPINs alike.',
  },
  {
    icon: 'scan' as const, title: 'Errors you can act on',
    body: 'Not just “invalid”. The exact position, what was expected there and what was found instead — including invisible characters that survive a copy and paste.',
  },
  {
    icon: 'pin' as const, title: 'Historical codes kept',
    body: 'Jurisdiction codes retired or renamed over the years still resolve: UR and UT, OR and OD, CT and CG, TS and TG, plus the merged Dadra and Nagar Haveli and Daman and Diu.',
  },
  {
    icon: 'warning' as const, title: 'Honest uncertainty',
    body: 'Where published sources disagree or a code is ambiguous, the result says so and asks you to confirm with the MCA instead of guessing a confident answer.',
  },
  {
    icon: 'lock' as const, title: 'Nothing leaves the page',
    body: 'All checking happens in your browser. No upload, no account, no logging, no analytics on what you paste, and nothing kept after you close the tab.',
  },
]

export function WhatYouGet() {
  return <section className="band" id="what-you-get" aria-labelledby="what-you-get-title">
    <div className="shell">
      <p className="caps rust">What you get</p>
      <h2 id="what-you-get-title">Every identifier, read field by field</h2>
      <p className="lede">
        A CIN carries six pieces of information and an LLPIN three. This reads them out, checks
        each one against the rules, and tells you precisely where a line goes wrong.
      </p>
      <ul className="cards-grid">
        {benefits.map(item =>
          <li key={item.title} className="feature">
            <span className="feature-icon"><Icon name={item.icon} /></span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        )}
      </ul>
    </div>
  </section>
}

/* -------------------------------------------------------------- how it works */

const steps = [
  { title: 'Paste your list', body: 'One CIN or LLPIN per line. Blank lines are skipped but line numbers are kept, so row 48 stays row 48.' },
  { title: 'Check the batch', body: 'Everything is parsed in your browser. Large lists are paged 50 at a time with running totals.' },
  { title: 'Work the errors', body: 'Filter to invalid or needs-review, fix the lines that are wrong, and check again.' },
]

export function HowItWorks() {
  return <section className="band how" id="how-it-works" aria-labelledby="how-it-works-title">
    <div className="shell">
      <p className="caps rust centred">How it works</p>
      <h2 id="how-it-works-title" className="centred">Three steps, no sign-in</h2>
      <ol className="steps">
        {steps.map((step, index) =>
          <li key={step.title}>
            <span className="step-number" aria-hidden="true">{index + 1}</span>
            <h3><span className="sr-only">Step {index + 1}. </span>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        )}
      </ol>
    </div>
  </section>
}

/* ----------------------------------------------------------------- accordion */

function Accordion({ items }: { items: { q: string, a: ReactNode, chip?: string }[] }) {
  const [open, setOpen] = useState<string | null>(null)
  const base = useId()
  return <div className="accordion">
    {items.map(item => {
      const expanded = open === item.q
      const panel = base + item.q.replace(/\W+/g, '-')
      return <div className={'accordion-item' + (expanded ? ' open' : '')} key={item.q}>
        <h3>
          <button type="button" aria-expanded={expanded} aria-controls={panel}
            onClick={() => setOpen(expanded ? null : item.q)}>
            {item.chip && <span className="chip">{item.chip}</span>}
            <span className="accordion-q">{item.q}</span>
            <Icon name="chevron" />
          </button>
        </h3>
        <div id={panel} className="accordion-panel" hidden={!expanded}>{item.a}</div>
      </div>
    })}
  </div>
}

/* ----------------------------------------------------------------------- FAQ */

const faqs = [
  {
    q: 'Does a valid result mean the company is registered?',
    a: <p>No, and this is the most important thing on the page. A valid result means the identifier is
      <em> built correctly</em> — right length, right characters in the right places, codes this tool
      recognises. It is not a lookup. A well-formed identifier that was never issued to anybody will
      still come back valid. To confirm a company exists or is active, check the MCA register.</p>,
  },
  {
    q: 'What is the difference between “Invalid format” and “Invalid under supported rules”?',
    a: <p><strong>Invalid format</strong> means the length, characters or separators are wrong.
      <strong> Invalid under supported rules</strong> means the structure fits but a code is unsupported
      or the year is zero or in the future. Check unfamiliar historical codes against MCA records.</p>,
  },
  {
    q: 'Why do some fields say “Unavailable” or “Unresolved”?',
    a: <>
      <p><strong>Unavailable</strong> means the field cannot be read reliably.
        <strong> Unresolved</strong> means the code can be read but is missing from this tool’s reference data.</p>
      <p><strong>Not encoded</strong> means the LLPIN contains no state or year.
        <strong> Not applicable</strong> means a company field, such as listing or company type, does not apply to an LLP.</p>
    </>,
  },
  {
    q: 'What does “Needs review” mean?',
    a: <p>A warning flags something to verify, such as an unusually early year, an ambiguous code
      or an all-zero serial. Both valid and invalid lines can need review, so the counts can overlap.</p>,
  },
  {
    q: 'Why was my identifier rejected when it looks right?',
    a: <>
      <p>Usually an invisible character that came along with a copy and paste — a non-breaking space
        from a Word document, a zero-width space from a web page, or a typographic dash instead of a
        plain hyphen. These look identical on screen.</p>
      <p>The error message names the exact character and position, for example
        <code>U+00A0</code> for a non-breaking space. This tool deliberately reports them rather than
        silently deleting them, so what you check is exactly what your spreadsheet holds.</p>
    </>,
  },
  {
    q: 'Are my identifiers uploaded anywhere?',
    a: <p>No. Everything runs in your browser. There is no server, no account, no analytics on what you
      paste and no storage — reload the page and it is gone. You can confirm this in your browser&rsquo;s
      network panel: checking a batch makes no requests at all.</p>,
  },
  {
    q: 'How many can I check at once?',
    a: <p>There is no fixed cap. Tens of thousands of lines are handled comfortably and results are paged
      fifty at a time. Very large lists use more memory, since everything stays in the page.</p>,
  },
]

export function Faq() {
  return <section className="band" id="questions" aria-labelledby="questions-title">
    <div className="shell narrow">
      <p className="caps rust">Questions</p>
      <h2 id="questions-title">Before you trust a result</h2>
      <Accordion items={faqs} />
    </div>
  </section>
}

/* --------------------------------------------------------------- format guide */

const formats = [
  {
    chip: 'CIN', q: 'Corporate Identity Number — 21 characters',
    a: <>
      <p>Issued to every company registered with the Registrar of Companies. Six fields, fixed width,
        no separators. Example: <code>L17110MH1973PLC019786</code>.</p>
      <dl className="spec">
        <div><dt>Position 1 — Listing</dt><dd><code>L</code> listed on a stock exchange, <code>U</code> unlisted.</dd></div>
        <div><dt>Positions 2–6 — Industry</dt><dd>Five digits for the economic activity at registration.</dd></div>
        <div><dt>Positions 7–8 — State</dt><dd>Two letters for the registering jurisdiction, such as <code>MH</code> or <code>KA</code>.</dd></div>
        <div><dt>Positions 9–12 — Year</dt><dd>Four-digit year of incorporation.</dd></div>
        <div><dt>Positions 13–15 — Type</dt><dd>Three letters: <code>PLC</code>, <code>PTC</code>, <code>OPC</code>, <code>GOI</code>, <code>SGC</code>, <code>NPL</code> and others.</dd></div>
        <div><dt>Positions 16–21 — Number</dt><dd>Six-digit registration number. Leading zeros are significant.</dd></div>
      </dl>
    </>,
  },
  {
    chip: 'LLPIN', q: 'Limited Liability Partnership Identification Number — 8 characters',
    a: <>
      <p>Issued to LLPs. Three letters, an ASCII hyphen, four digits. Example: <code>AAA-1234</code>.</p>
      <dl className="spec">
        <div><dt>Positions 1–3 — Prefix</dt><dd>Three letters, A to Z.</dd></div>
        <div><dt>Position 4 — Separator</dt><dd>A plain ASCII hyphen. An en dash or minus sign is rejected.</dd></div>
        <div><dt>Positions 5–8 — Serial</dt><dd>Four digits. These are a serial number, not a year.</dd></div>
      </dl>
      <p>An LLPIN carries no state, no year and no company type, so those fields are reported as
        not encoded rather than guessed.</p>
    </>,
  },
  {
    chip: 'Codes', q: 'Which jurisdiction and type codes are recognised',
    a: <>
      <p>Forty-three jurisdiction codes, including historical and office-level ones that still appear in
        older records: <code>UR</code> and <code>UT</code> for Uttarakhand, <code>OR</code> and
        <code> OD</code> for Odisha, <code>CT</code> and <code>CG</code> for Chhattisgarh,
        <code> TS</code> and <code>TG</code> for Telangana, <code>DD</code> and <code>DN</code> for the
        merged territory, <code>PN</code> for the Pune jurisdiction and <code>TZ</code> for Coimbatore.</p>
      <p>Twelve company type codes: <code>PLC</code>, <code>PTC</code>, <code>OPC</code>,
        <code> GOI</code>, <code>SGC</code>, <code>FTC</code>, <code>FLC</code>, <code>NPL</code>,
        <code> GAP</code>, <code>GAT</code>, <code>ULL</code> and <code>ULT</code>.</p>
      <p>Coverage is not guaranteed to be complete. A code that is not recognised is reported as such,
        with a prompt to confirm it against the MCA register, rather than being resolved to a guess.</p>
    </>,
  },
]

export function FormatGuide() {
  return <section className="band" id="formats" aria-labelledby="formats-title">
    <div className="shell narrow">
      <p className="caps rust">The formats</p>
      <h2 id="formats-title">What a CIN and an LLPIN actually encode</h2>
      <Accordion items={formats} />
    </div>
  </section>
}
