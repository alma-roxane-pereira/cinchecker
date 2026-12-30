import { expect, it } from 'vitest'
import { processBatch, statusOf } from '../src/domain/processBatch'

const batch = (text: string) => processBatch(text, 2026)
const check = (text: string) => batch(text).rows[0]!

it('keeps listing and company type independent in the FileSure illustration', () => {
  const row = check('L01631KA2010PTC096843')
  expect(row.issues).toEqual([])
  expect(row.fields.listing).toBe('Listed')
  expect(row.fields.companyType).toMatch(/private/i)
})

it.each([
  ['\u00a0AAA-1234', 1, 'non-breaking space', 'U+00A0'],
  ['AAA-12\u200b34', 7, 'zero-width space', 'U+200B'],
  ['\ufeffAAA-1234', 1, 'byte order mark (BOM)', 'U+FEFF'],
  ['AAA-123４', 8, 'full-width digit', 'U+FF14'],
  ['AAA–1234', 4, 'en dash', 'U+2013'],
  ['AAA—1234', 4, 'em dash', 'U+2014'],
  ['AAA‑1234', 4, 'non-breaking hyphen', 'U+2011'],
  ['AAA−1234', 4, 'minus sign', 'U+2212'],
  ['AAA－1234', 4, 'full-width hyphen', 'U+FF0D'],
] as const)('names the unexpected character in %s without repairing it', (input, position, name, point) => {
  const row = check(input)
  expect(row).toMatchObject({ original: input, normalized: input, issues: [{ category: 'structural', position }] })
  const message = row.issues[0]!.message
  expect(message).toContain(name)
  expect(message).toContain(point)
  expect(message.toLowerCase()).toContain('position ' + position)
  if (position === 4) expect(message).toContain('ASCII hyphen (-)')
  if (position === 8) expect(message).toContain('0–9')
})

it('uses singular and plural counts for Unicode code points', () => {
  expect(check('😀').issues[0]?.message).toContain('Received 1 character.')
  expect(check('😀?').issues[0]?.message).toContain('Received 2 characters.')
})

it('explains early years without claiming a historical cutoff for validity', () => {
  const row = check('U74999RJ1856PLC000649')
  expect(row.issues).toMatchObject([{category:'warning', code:'YEAR_EARLY', position:9}])
  expect(row.issues[0]?.message).toMatch(/1856.*unusually early.*MCA/)
  expect(check('U74999RJ1857PLC000649').issues).toEqual([])
})

it.each(['AAA-1234','AAA-0001','AAA-2020','ZZZ-9999','lll-1234'])(
  'keeps %s serial separate from incorporation details', value => {
    expect(check(value)).toMatchObject({
      kind: 'LLPIN', issues: [],
      fields: {
        listing: 'Not applicable', companyType: 'Not applicable',
        state: 'Not encoded', year: 'Not encoded', serial: value.slice(4),
      },
    })
  })
it('warns on zero serial', () => {
  expect(statusOf(check('AAA-0000'))).toEqual({valid: true, needsReview: true})
})
it.each([
  ['AAA1234','LLPIN_MISSING_HYPHEN',4], ['AAA_1234','LLPIN_SEPARATOR',4],
  ['AAA–1234','LLPIN_SEPARATOR',4], ['AAA 1234','LLPIN_SEPARATOR',4],
  ['AA1-1234','LLPIN_PREFIX',3], ['AAA-12O4','LLPIN_SERIAL',7],
  ['AAA-１２３４','LLPIN_SERIAL',5], ['АAA-1234','LLPIN_PREFIX',1],
  ['ſAA-1234','LLPIN_PREFIX',1], ['AßA-1234','LLPIN_PREFIX',2],
  ['AA😀-12O4','LLPIN_PREFIX',3],
] as const)('diagnoses %s', (value, code, position) => {
  const row = check(value)
  expect(row.kind).toBe('LLPIN')
  expect(row.issues[0]).toMatchObject({category: 'structural', code, position})
  expect(statusOf(row).valid).toBe(false)
})
it('counts a supplementary character once', () => {
  const row = check('AA😀-12O4')
  expect(row.issues.map(i => i.position)).toEqual([3,7])
  expect(row.issues[0]?.message).toContain('U+1F600')
})
it.each([
  ['AAA-123','LLPIN_LENGTH'], ['AAA-12345','LLPIN_LENGTH'],
  ['AAA--1234','LLPIN_SEPARATOR'], ['AA-A1234','LLPIN_SEPARATOR'],
  ['L17110MH1973PLC01978','CIN_LENGTH'], ['L17110MH1973PLC0197860','CIN_LENGTH'],
  ['AAA-1234,BBB-1234','ONE_PER_LINE'],
])('avoids cascading errors for %s', (input, code) => {
  const row = check(input)
  expect(row.issues.map(i => i.code)).toEqual([code])
  expect(row.fields.year).not.toBe('1973')
})
it.each(['HELLO','12345678','ABCDEFGHIJKLMNOPQRSTU','<script>alert(1)</script>'])(
  'does not force a classification for %s', value => {
    expect(check(value)).toMatchObject({kind: 'UNKNOWN', issues: [{code:'UNKNOWN_FORMAT'}]})
    expect(check(value).issues[0]?.message).toMatch(/CIN.*LLPIN/)
  })
it.each([
  ['AAA-12\u200B34','U+200B'], ['\u00a0AAA-1234','U+00A0'],
  ['U62011 KA2020PTC123456','U+0020'], ['AAA-12\t34','U+0009'],
  ['AAA-1234\uFEFF','U+FEFF'], ['AAA–1234','U+2013'],
])('explains retained whitespace or Unicode in %s', (value, point) => {
  const row = check(value)
  expect(row.normalized).toBe(value)
  expect(row.issues).toHaveLength(1)
  expect(row.issues[0]?.message).toContain(point)
})
it('only strips ASCII space and tab, retaining raw text, source lines and duplicates', () => {
  const result = batch('  l17110mh1973plc019786\t\r\n\nAAA-2020\rL17110MH1973PLC019786\n')
  expect(result.rows.map(r => r.lineNumber)).toEqual([1,3,4])
  expect(result.rows[0]?.original).toBe('  l17110mh1973plc019786\t')
  expect(result.rows[0]?.normalized).toBe('L17110MH1973PLC019786')
  expect(result.summary).toEqual({total:3, valid:3, invalid:0, needsReview:0})
})
it('does not turn blank lines into failures', () => {
  expect(batch(' \t\r\n\r')).toEqual({rows:[],summary:{total:0,valid:0,invalid:0,needsReview:0}})
})
it('counts review independently of validity and isolates bad rows', () => {
  expect(batch('AAA-0000\n?\nU62011ZZ2020FLC123456\nAAA-0001').summary)
    .toEqual({total:4,valid:2,invalid:2,needsReview:2})
})
it('bounds previews while retaining a long original and exact code point length', () => {
  const input = '😀'.repeat(100000)
  const row = check(input)
  expect(row.original).toBe(input)
  expect(Array.from(row.preview)).toHaveLength(80)
  expect(row.length).toBe(100000)
  expect(row.issues[0]?.message).toContain('100000')
})
it.each(['AAA-0001','X17A10MH1973PLC01978B'])('checks 10,000 copies of %s', input => {
  const result = batch(Array(10000).fill(input).join('\n'))
  expect(result.rows).toHaveLength(10000)
  expect(result.rows.at(-1)?.lineNumber).toBe(10000)
  expect(result.summary.invalid).toBe(input === 'AAA-0001' ? 0 : 10000)
})


it.each(['AAA1-234', 'A-AA1234', 'AAA-1-234', 'AAA12-34'])(
  'reports a displaced or extra hyphen once in %s', value => {
    const row = check(value)
    expect(row.kind).toBe('LLPIN')
    expect(row.fields.serial).toBeUndefined()
    expect(row.issues.map(i => i.code)).toEqual(['LLPIN_SEPARATOR'])
  })
it('retains original Unicode space-only input as an error', () => {
  const row = check('\u00a0')
  expect(row.issues[0]?.message).toContain('U+00A0')
})
it('does not normalize away internal spaces', () => {
  const row = check('L17 10MH1973PLC019786')
  expect(row.issues).toMatchObject([{field: 'industry', position: 4}])
  expect(row.fields.year).toBe('1973')
})
it('preserves a valid serial when only the separator was substituted', () => {
  expect(check('AAA_0001').fields.serial).toBe('0001')
})


it('withholds speculative CIN fields after an inserted space and truncated serial', () => {
  const row = check('L17110 MH1973PLC01978')
  expect(row.issues).toMatchObject([{code:'CIN_ALIGNMENT',position:7}])
  expect(row.fields.year).toBeUndefined()
})

it.each([
  ['AB-10000', 3], ['AB-12345', 3], ['ABCD-000', 5], ['AAA1-234', 5],
] as const)('withholds the serial and locates the displaced hyphen in %s', (input, actual) => {
  const row = check(input)
  expect(row.kind).toBe('LLPIN')
  expect(row.issues).toMatchObject([{category:'structural', code:'LLPIN_SEPARATOR', field:'separator'}])
  expect(row.issues[0]?.message).toMatch(/ASCII hyphen.*position 4/)
  expect(row.issues[0]?.message).toContain('position ' + actual)
  expect(row.fields.serial).toBeUndefined()
  expect(statusOf(row)).toEqual({valid:false, needsReview:false})
})

it.each([
  'AAA-1234BBB-5678',
  'L17110MH1973PLC019786U62011KA2020PTC123456',
  'L17110MH1973PLC019786AAA-1234',
  'AAA-1234L17110MH1973PLC019786',
  '  aaa-0000, bbb-5678\t',
  'AAA-1234 \t U62011KA2020PTC123456',
  'AAA-1234\u00a0BBB-5678',
  'AAA-1234;BBB-5678CCC-9999',
  'AAA-1234' + ' '.repeat(90) + 'BBB-5678',
])('returns one unsplit row for complete identifiers in %s', input => {
  const result = batch(input)
  expect(result.summary).toEqual({total:1, valid:0, invalid:1, needsReview:0})
  expect(result.rows).toHaveLength(1)
  const row = result.rows[0]!
  expect(row.original).toBe(input)
  expect(row.kind).toBe('UNKNOWN')
  expect(row.fields).toEqual({})
  expect(row.issues).toMatchObject([{category:'structural',code:'ONE_PER_LINE'}])
  expect(row.issues[0]?.message).toMatch(/one identifier per line/i)
})

it.each([
  'AAA-1234,B', 'AAA-1234 random long text', 'L17110MH1973PLC019786,AAA-123',
  'AAA-1234BBB-56789', 'X'.repeat(200), 'AAA-1234'.repeat(10) + 'junk',
])('does not infer multiple identifiers from %s', input => {
  const row = check(input)
  expect(statusOf(row).valid).toBe(false)
  expect(row.issues.map(issue => issue.code)).not.toContain('ONE_PER_LINE')
})

it.each([
  ['U6201KA2020 PTC123456', 'U+0020'],
  ['U6201JK1856\tFLC000000', 'U+0009'],
])('diagnoses the shift in %s without decoding or warning', (input, point) => {
  const row = check(input)
  expect(row.normalized).toBe(input)
  expect(row.kind).toBe('CIN')
  expect(row.fields).toEqual({})
  expect(row.issues).toMatchObject([{code:'CIN_ALIGNMENT',category:'structural',position:12}])
  expect(row.issues[0]?.message).toContain(point)
  expect(row.issues[0]?.message).toMatch(/whitespace/i)
  expect(row.issues[0]?.message).toMatch(/alignment/i)
  expect(statusOf(row)).toEqual({valid:false,needsReview:false})
})

it('preserves line numbers, duplicates, independent errors and counts across all three defects', () => {
  const result = batch('AB-10000\r\n\nAAA-0000\rU6201KA2020 PTC123456\nAAA-1234BBB-5678\nAB-10000\nX17A10MH1973PLC01978B\nAAA-1234')
  expect(result.rows.map(r => r.lineNumber)).toEqual([1,3,4,5,6,7,8])
  expect(result.rows[4]?.original).toBe('AB-10000')
  expect(result.rows[5]?.issues.map(i => i.position)).toEqual([1,4,21])
  expect(result.summary).toEqual({total:7,valid:2,invalid:5,needsReview:1})
})
