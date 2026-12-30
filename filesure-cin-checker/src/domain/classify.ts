export type Kind = 'CIN' | 'LLPIN' | 'UNKNOWN'

// Examine the pattern only for diagnosis. Do not accept the stripped value.
export function displacedHyphen(text: string): boolean {
  if (!text.includes('-') || (text.length === 8 && text[3] === '-')) return false
  // A short prefix and long serial can still total eight characters (AB-10000).
  return (text.length === 8 && /^[A-Z]{1,4}-[0-9]{3,6}$/.test(text)) ||
    /^[A-Z]{3}[0-9]{4}$/.test(text.replaceAll('-', ''))
}

// A match here selects diagnostic rules. It never confers validity.
export function classify(chars: readonly string[]): Kind {
  const text = chars.join('')
  const segment = (start: number, end: number) => chars.slice(start, end).join('')
  const industry = /^[0-9]{5}$/.test(segment(1, 6))
  const year = /^[0-9]{4}$/.test(segment(8, 12))
  const registration = /^[0-9]{6}$/.test(segment(15, 21))
  const state = /^[A-Z]{2}$/.test(segment(6, 8))
  const type = /^[A-Z]{3}$/.test(segment(12, 15))
  const listing = /^[LU]/.test(text)
  const matches = [industry, year, registration, state, type, listing].filter(Boolean).length

  // The suffix helps when an insertion shifts all the earlier boundaries.
  if ((matches >= 3 && (industry || year || registration) && (listing || state || type)) ||
      /^[LU][0-9]{5}/.test(text) || /[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/.test(text)) {
    return 'CIN'
  }

  const prefix = /^[A-Z]{3}/.test(text)
  const serial = /[0-9]{4}$/.test(text)
  const hyphen = chars[3] === '-'
  const nearPrefix = chars.slice(0, 3).filter(c => /[A-Z]/.test(c)).length >= 2
  const nearSerial = chars.slice(4, 8).filter(c => /[0-9]/.test(c)).length >= 3
  if (displacedHyphen(text) || (hyphen && nearPrefix && nearSerial) ||
      (prefix && (hyphen || serial || /^[A-Z]{3}[0-9]{3}/.test(text))) ||
      (hyphen && serial) || /^[A-Z]{1,4}-[A-Z0-9]{3,5}$/.test(text)) {
    return 'LLPIN'
  }
  return 'UNKNOWN'
}
