import { Icon } from './Icon'

const SITE = 'https://www.filesure.in'

const columns = [
  {
    heading: 'This tool', links: [
      { label: 'Check identifiers', href: '#identifiers' },
      { label: 'What you get', href: '#what-you-get' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Questions', href: '#questions' },
      { label: 'Format reference', href: '#formats' },
    ],
  },
  {
    heading: 'Free tools', links: [
      { label: 'Compliance Check', href: SITE + '/tools/compliance-check' },
      { label: 'XBRL Viewer', href: SITE + '/tools/xbrl-viewer' },
    ],
  },
  {
    heading: 'FileSure', links: [
      { label: 'Company search', href: SITE },
      { label: 'Pricing', href: SITE + '/pricing' },
      { label: 'Docs', href: SITE + '/docs' },
    ],
  },
]

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-inner">
      <div className="footer-top">
        <div className="footer-brand">
          <span className="wordmark">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="2" y="3" width="4" height="8" rx="1" />
              <rect x="2" y="13" width="4" height="8" rx="1" />
              <rect x="8" y="3" width="4" height="4" rx="1" />
              <rect x="8" y="9" width="4" height="12" rx="1" />
            </svg>
            FILESURE
          </span>
          <p>CIN &amp; LLPIN Checker — an unaffiliated take-home prototype built to FileSure&rsquo;s published design.</p>
        </div>

        <div className="footer-columns">
          {columns.map(column =>
            <div key={column.heading}>
              <h2>{column.heading}</h2>
              <ul>
                {column.links.map(link =>
                  <li key={link.label}>
                    {link.href.startsWith('#')
                      ? <a href={link.href}>{link.label}</a>
                      : <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>}
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="footer-note">
        <Icon name="info" />
        <p>
          <strong>Prototype notice.</strong> This page is a candidate take-home exercise and is not operated
          by or affiliated with FileSure India Private Limited. It checks the structure of identifiers you
          type. It performs no lookup against the Ministry of Corporate Affairs and makes no statement about
          whether any company or LLP exists, is registered or is active. No identifier leaves your browser.
        </p>
      </div>

      <div className="footer-base">
        <p>Built as a take-home project. Reference design observed on filesure.in.</p>
        <p className="footer-privacy"><Icon name="lock" size={14} /> Processed locally · nothing uploaded</p>
      </div>
    </div>
  </footer>
}
