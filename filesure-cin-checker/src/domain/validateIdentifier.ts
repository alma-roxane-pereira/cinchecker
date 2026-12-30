import { classify, displacedHyphen, type Kind } from './classify'
import { companyTypes, jurisdictions, stateNotes } from './reference'

interface Issue {
  category: 'structural' | 'domain' | 'warning'
  code: string
  field: keyof Fields | 'identifier' | 'prefix' | 'separator'
  position?: number
  message: string
}

// Missing fields are unreliable. Explicit labels distinguish other unavailable values.
interface Fields {
  listing?: string
  industry?: string
  state?: string
  stateNote?: string
  year?: string
  companyType?: string
  registration?: string
  serial?: string
}

export interface Result {
  kind: Kind
  fields: Fields
  issues: Issue[]
}

const characterNames: Record<string, string> = {
  '\u00A0': 'non-breaking space',
  '\u202F': 'narrow non-breaking space',
  '\u200B': 'zero-width space',
  '\uFEFF': 'byte order mark (BOM)',
  '\u2010': 'Unicode hyphen',
  '\u2011': 'non-breaking hyphen',
  '\u2012': 'figure dash',
  '\u2013': 'en dash',
  '\u2014': 'em dash',
  '\u2015': 'horizontal bar',
  '\u2212': 'minus sign',
  '\uFF0D': 'full-width hyphen',
}

function observed(char: string) {
  if (/^[!-~]$/.test(char)) return '“' + char + '”'
  const point = 'U+' + char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')
  const name = characterNames[char] ?? (/^[０-９]$/.test(char) ? 'full-width digit ' + char
    : /\p{Dash}/u.test(char) ? 'Unicode dash' : undefined)
  return name ? name + ' (' + point + ')' : point
}

function receivedLength(length: number) {
  return 'Received ' + length + (length === 1 ? ' character.' : ' characters.')
}

// Require complete shapes across the whole line, including beyond the preview.
const shape = /(?:[A-Z]{3}-\d{4}|[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6})/.source
const multipleIdentifiers = new RegExp('^' + shape + '(?:[,;\\s]*' + shape + ')+$')

export function validateIdentifier(chars: readonly string[], length: number, year: number, fullText?: string): Result {
  const text = chars.join('')
  const issues: Issue[] = []
  const fields: Fields = {}
  const issue = (category: Issue['category'], code: string, field: Issue['field'],
    message: string, position?: number) => {
    issues.push({ category, code, field, position, message })
  }

  if (length >= 16 && multipleIdentifiers.test(fullText ?? text)) {
    issue('structural', 'ONE_PER_LINE', 'identifier', 'Enter one identifier per line.')
    return {kind: 'UNKNOWN', fields, issues}
  }
  const kind = classify(chars)
  const result = {kind, fields, issues}
  const expected = kind === 'CIN' ? 21 : 8
  if (kind === 'LLPIN') {
    fields.listing = fields.companyType = 'Not applicable'
    fields.state = fields.year = 'Not encoded'
  }

  // Do not parse positional fields when a delimiter or a length error shifts them.
  if (kind === 'LLPIN' && /^[A-Z]{3}[0-9]{4}$/.test(text)) {
    issue('structural', 'LLPIN_MISSING_HYPHEN', 'separator',
      'Insert an ASCII hyphen (-) at position 4, after the three letters.', 4)
    return result
  }
  if (kind === 'LLPIN' && displacedHyphen(text)) {
    const actual = chars.findIndex((c, index) => c === '-' && index !== 3) + 1
    issue('structural', 'LLPIN_SEPARATOR', 'separator',
      'Use exactly one ASCII hyphen (-) at position 4. Found a misplaced hyphen at position ' +
      actual + '. ' + receivedLength(length), actual)
    return result
  }
  if (kind === 'UNKNOWN' || length !== expected) {
    const bad = chars.findIndex(c => !/^[!-~]$/.test(c))
    const unexpected = chars[bad]
    const extra = unexpected ? ' Unexpected ' + observed(unexpected) + ' at position ' + (bad + 1) + '.' : ''
    const hint = unexpected && /[\u00A0\u202F\u200B\uFEFF]/.test(unexpected)
      ? ' Remove the hidden character and check again.' : ''
    const format = kind === 'UNKNOWN' ? 'a 21-character CIN or an LLPIN such as AAA-1234'
      : (kind === 'LLPIN' ? 'an 8-character LLPIN' : 'a 21-character CIN')
    issue('structural', kind === 'UNKNOWN' ? 'UNKNOWN_FORMAT' : kind + '_LENGTH', 'identifier',
      'Expected ' + format + '. ' + receivedLength(length) + extra + hint, bad < 0 ? undefined : bad + 1)
    return result
  }

  // A separator outside a shortened numeric field can leave the total at 21.
  // Use the surrounding shape only for diagnosis, never for decoding.
  if (kind === 'CIN') {
    const gap = chars.findIndex(c => !/[A-Z0-9]/.test(c))
    if (gap >= 0) {
      const surrounding = chars.slice(0, gap).join('') + chars.slice(gap + 1).join('')
      const shortRegistration = gap < 15 && /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{5}$/.test(surrounding)
      const shortIndustry = gap >= 6 && /^[LU]\d{4}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(surrounding)
      if (shortRegistration || shortIndustry) {
        const field = shortIndustry ? 'five-digit industry code' : 'six-digit registration number'
        const separator = chars[gap]!
        const description = /\s/.test(separator) ? 'whitespace ' + observed(separator) : observed(separator)
        issue('structural', 'CIN_ALIGNMENT', 'identifier',
          'Unexpected ' + description + ' at position ' + (gap + 1) +
          '. Check the field alignment and ' + field + '.', gap + 1)
        return result
      }
    }
  }

  // 1-based inclusive positions, traversed in the same order as the identifier.
  function segment(start: number, end: number, pattern: RegExp, field: Issue['field'],
    code: string, expectedChar: string) {
    const value = chars.slice(start - 1, end)
    let ok = true
    value.forEach((char, offset) => {
      if (pattern.test(char)) return
      ok = false
      const position = start + offset
      issue('structural', code, field, 'Position ' + position + ' (' + field +
        ') expected ' + expectedChar + ', received ' + observed(char) + '.', position)
    })
    return ok ? value.join('') : undefined
  }

  const letter = /[A-Z]/
  const digit = /[0-9]/
  if (kind === 'LLPIN') {
    segment(1, 3, letter, 'prefix', 'LLPIN_PREFIX', 'A–Z')
    segment(4, 4, /-/, 'separator', 'LLPIN_SEPARATOR', 'an ASCII hyphen (-)')
    fields.serial = segment(5, 8, digit, 'serial', 'LLPIN_SERIAL', '0–9')
    if (fields.serial === '0000') {
      issue('warning', 'LLPIN_SERIAL_ZERO', 'serial', 'Verify the all-zero LLPIN serial with MCA.', 5)
    }
    return result
  }

  function lookup(field: 'state' | 'companyType', code: string, position: number,
    dictionary: Readonly<Partial<Record<string, string>>>) {
    const value = dictionary[code]
    if (value) return value
    const state = field === 'state'
    issue('domain', state ? 'JURISDICTION_UNKNOWN' : 'TYPE_UNKNOWN', field,
      'Unsupported ' + (state ? 'jurisdiction' : 'company type') + ' code ' + code +
      ' at position ' + position + '. Invalid under supported rules. Historical coverage may be incomplete. Verify with MCA.', position)
    return 'Unresolved'
  }

  const listing = segment(1, 1, /[LU]/, 'listing', 'LISTING_INVALID', 'L or U')
  if (listing) fields.listing = listing === 'L' ? 'Listed' : 'Unlisted'
  fields.industry = segment(2, 6, digit, 'industry', 'INDUSTRY_DIGITS', '0–9')
  const state = segment(7, 8, letter, 'state', 'JURISDICTION_LETTERS', 'A–Z')
  if (state) {
    fields.state = lookup('state', state, 7, jurisdictions)
    fields.stateNote = stateNotes[state]
    if (state === 'JK') {
      issue('warning', 'JURISDICTION_AMBIGUOUS', 'state',
        'JK can also appear for Ladakh. Verify the current registered location with MCA.', 7)
    }
  }

  const encodedYear = segment(9, 12, digit, 'year', 'YEAR_DIGITS', '0–9')
  if (encodedYear === '0000') {
    issue('domain', 'YEAR_ZERO', 'year', 'Incorporation year 0000 is invalid.', 9)
  } else if (encodedYear && Number(encodedYear) > year) {
    issue('domain', 'YEAR_FUTURE', 'year', 'Year ' + encodedYear + ' exceeds the current Indian year ' + year + '.', 9)
  } else if (encodedYear) {
    fields.year = encodedYear
    if (Number(encodedYear) < 1857) {
      issue('warning', 'YEAR_EARLY', 'year',
        'Incorporation year ' + encodedYear + ' is unusually early. Check the year against MCA records.', 9)
    }
  }

  const type = segment(13, 15, letter, 'companyType', 'TYPE_LETTERS', 'A–Z')
  if (type) {
    fields.companyType = lookup('companyType', type, 13, companyTypes)
    if (type === 'FLC') {
      issue('warning', 'TYPE_AMBIGUOUS', 'companyType',
        'Published FLC meanings differ. Verify the public limited subtype with MCA.', 13)
    }
  }
  fields.registration = segment(16, 21, digit, 'registration', 'REGISTRATION_DIGITS', '0–9')
  if (fields.registration === '000000') {
    issue('warning', 'REGISTRATION_ZERO', 'registration', 'Verify the all-zero registration number with MCA.', 16)
  }
  return result
}
