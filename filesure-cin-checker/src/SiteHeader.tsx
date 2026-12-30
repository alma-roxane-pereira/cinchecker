import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

const SITE = 'https://www.filesure.in'

// Real destinations on the live site. The checker itself is this prototype,
// so it is marked as current rather than linked away.
const tools = [
  { name: 'Compliance Check', href: SITE + '/tools/compliance-check',
    note: 'Every mandatory MCA filing a company owes, year by year. Free.', icon: 'shield' as const },
  { name: 'XBRL Viewer', href: SITE + '/tools/xbrl-viewer',
    note: 'Open an MCA AOC-4 XBRL file as readable financial statements. Free.', icon: 'doc' as const },
]

function Wordmark() {
  return <span className="wordmark">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <rect x="2" y="3" width="4" height="8" rx="1" />
      <rect x="2" y="13" width="4" height="8" rx="1" />
      <rect x="8" y="3" width="4" height="4" rx="1" />
      <rect x="8" y="9" width="4" height="12" rx="1" />
    </svg>
    <span className="wordmark-text">FILESURE</span>
  </span>
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const away = (event: MouseEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        wrap.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <header className="site-header">
    <div className="header-inner">
      <a className="brand" href={SITE}><Wordmark /></a>

      <nav className="site-nav" aria-label="FileSure">
        <div className="menu-wrap" ref={wrap}>
          <button type="button" className="nav-link current" aria-expanded={open}
            onClick={() => setOpen(value => !value)}>
            Free Tools <Icon name="chevron" size={16} />
          </button>
          {open && <div className="menu">
            <span className="menu-current">
              <span className="menu-icon"><Icon name="scan" size={16} /></span>
              <span>
                <strong>CIN &amp; LLPIN Checker <em>Prototype</em></strong>
                <small>Decode and check identifier formats in a batch. You are here.</small>
              </span>
            </span>
            {tools.map(tool =>
              <a key={tool.name} href={tool.href} target="_blank" rel="noopener noreferrer"
                onClick={() => setOpen(false)}>
                <span className="menu-icon"><Icon name={tool.icon} size={16} /></span>
                <span>
                  <strong>{tool.name} <Icon name="external" size={12} /></strong>
                  <small>{tool.note}</small>
                </span>
              </a>
            )}
          </div>}
        </div>
        <a className="nav-link hide-sm" href={SITE + '/pricing'} target="_blank" rel="noopener noreferrer">Pricing</a>
      </nav>

      <a className="header-cta" href={SITE} target="_blank" rel="noopener noreferrer">
        {/* "Open" is clipped visually on narrow screens but kept in the accessible name. */}
        <span className="cta-word">Open</span>FileSure <Icon name="external" size={14} />
      </a>
    </div>
  </header>
}
