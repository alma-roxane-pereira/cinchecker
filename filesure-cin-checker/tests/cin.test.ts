import { expect, it } from 'vitest'
import { processBatch, statusOf } from '../src/domain/processBatch'
import { kolkataYear } from '../src/utils/date'

const check = (input: string) => processBatch(input, 2026).rows[0]!

it('decodes the assessment example without dropping zeros', () => {
  const row = check('L17110MH1973PLC019786')
  expect(row).toMatchObject({
    kind: 'CIN', issues: [],
    fields: {
      listing: 'Listed', industry: '17110', state: 'Maharashtra',
      year: '1973', companyType: 'Public limited company', registration: '019786',
    },
  })
})

it.each([
  ['PLC', 'Public limited company'], ['PTC', 'Private limited company'],
  ['OPC', 'One Person Company'], ['GOI', 'Central government company'],
  ['SGC', 'State government company'], ['NPL', 'Not-for-profit company'],
  ['FTC', 'Foreign-linked private limited company'], ['FLC', 'Public limited company'],
  ['GAP', 'Public association company'], ['GAT', 'Private association company'],
  ['ULL', 'Public unlimited-liability company'], ['ULT', 'Private unlimited-liability company'],
])('decodes %s independently of listing', (code, label) => {
  const row = check('U62011KA2020' + code + '123456')
  expect(row.fields).toMatchObject({ listing: 'Unlisted', companyType: label })
  expect(row.issues.map(i => i.code)).toEqual(code === 'FLC' ? ['TYPE_AMBIGUOUS'] : [])
})

it.each([
  ['AN','Andaman and Nicobar Islands'], ['AP','Andhra Pradesh'], ['AR','Arunachal Pradesh'],
  ['AS','Assam'], ['BR','Bihar'], ['CH','Chandigarh'], ['CG','Chhattisgarh'],
  ['DL','Delhi'], ['GA','Goa'], ['GJ','Gujarat'], ['HP','Himachal Pradesh'],
  ['HR','Haryana'], ['JH','Jharkhand'], ['KA','Karnataka'], ['KL','Kerala'],
  ['LD','Lakshadweep'], ['MH','Maharashtra'], ['ML','Meghalaya'], ['MN','Manipur'],
  ['MP','Madhya Pradesh'], ['MZ','Mizoram'], ['NL','Nagaland'], ['OR','Odisha'],
  ['PB','Punjab'], ['PY','Puducherry'], ['RJ','Rajasthan'], ['SK','Sikkim'],
  ['TG','Telangana'], ['TN','Tamil Nadu'], ['TR','Tripura'], ['UP','Uttar Pradesh'],
  ['UT','Uttarakhand'], ['WB','West Bengal'], ['DD','Dadra and Nagar Haveli and Daman and Diu'],
  ['JK','Jammu and Kashmir'],
])('resolves %s with historical context where needed', (code, state) => {
  const row = check('U62011' + code + '2020PTC123456')
  expect(row.fields.state).toBe(state)
  expect(row.issues.map(i => i.code)).toEqual(code === 'JK' ? ['JURISDICTION_AMBIGUOUS'] : [])
  if (code === 'DD') expect(row.fields.stateNote).toContain('Daman and Diu')
})

it.each([
  ['U74999LH2021GOI011282','Ladakh'],
  ['U40109UR2001SGC025867','Uttarakhand'],
  ['U40101DN2022GOI005707','Dadra and Nagar Haveli and Daman and Diu'],
  ['U22211PN1872PTC000006','Maharashtra'],
  ['U60231TZ1978PTC000801','Tamil Nadu'],
  ['U74999RJ1857PLC000649','Rajasthan'],
  ['L99999MH1863PLC000002','Maharashtra'],
  ['U00000WB1918PLC001406','West Bengal'],
  ['U62011TG1900PTC000001','Telangana'],
  ['U62011KA2009OPC123456','Karnataka'],
])('accepts %s without modern cross-field constraints', (value, state) => {
  const row = check(value)
  expect(row.fields.state).toBe(state)
  expect(row.issues).toEqual([])
})

it.each(['0001','1856','1857','2026'])('retains four digits for %s', year => {
  const row = check('U62011KA' + year + 'PTC123456')
  expect(row.fields.year).toBe(year)
  expect(statusOf(row)).toEqual({valid: true, needsReview: ['0001','1856'].includes(year)})
})
it.each([['0000','YEAR_ZERO'], ['2027','YEAR_FUTURE'], ['20A0','YEAR_DIGITS']])(
  'rejects year %s', (year, code) => {
    const row = check('U62011KA' + year + 'PTC123456')
    expect(row.issues.map(i => i.code)).toEqual([code])
    expect(statusOf(row).valid).toBe(false)
    expect(row.fields.year).toBeUndefined()
  })
it('uses the Indian year boundary independently of device timezone', () => {
  expect(kolkataYear(new Date('2026-12-31T18:29:59Z'))).toBe(2026)
  expect(kolkataYear(new Date('2026-12-31T18:30:00Z'))).toBe(2027)
})
it('fails both unsupported codes and preserves intact fields', () => {
  const row = check('U62011ZZ2020XYZ123456')
  expect(row.fields).toMatchObject({state: 'Unresolved', companyType: 'Unresolved', year: '2020'})
  expect(row.issues.map(i => [i.category, i.position])).toEqual([['domain',7],['domain',13]])
  for (const issue of row.issues) expect(issue.message).toMatch(/historical.*incomplete/i)
  expect(statusOf(row)).toEqual({valid: false, needsReview: false})
})
it('keeps overlapping warnings and errors ordered', () => {
  const row = check('U62011ZZ2099FLC000000')
  expect(row.issues.map(i => i.code)).toEqual([
    'JURISDICTION_UNKNOWN','YEAR_FUTURE','TYPE_AMBIGUOUS','REGISTRATION_ZERO',
  ])
  expect(statusOf(row)).toEqual({valid: false, needsReview: true})
})
it('warns without rejecting all-zero registration', () => {
  expect(statusOf(check('U62011KA2020PTC000000'))).toEqual({valid: true, needsReview: true})
})
it('reports aligned errors once each', () => {
  const row = check('X17A10MH1973PLC01978B')
  expect(row.issues.map(i => [i.code, i.position])).toEqual([
    ['LISTING_INVALID',1], ['INDUSTRY_DIGITS',4], ['REGISTRATION_DIGITS',21],
  ])
  expect(row.fields).toMatchObject({state: 'Maharashtra', year: '1973'})
})
it('withholds malformed fields without unknown-code errors', () => {
  const row = check('U62011K12020PT2123456')
  expect(row.issues.map(i => i.position)).toEqual([8,15])
  expect(row.fields.state).toBeUndefined()
  expect(row.fields.companyType).toBeUndefined()
})


it.each(['LA','XX'])('does not invent an alias for %s', code => {
  const row = check('U62011' + code + '2020PTC123456')
  expect(row.issues).toMatchObject([{code:'JURISDICTION_UNKNOWN',category:'domain',position:7}])
  expect(row.issues[0]?.message).toContain(code)
  expect(row.fields.state).toBe('Unresolved')
  expect(statusOf(row).valid).toBe(false)
})
it.each([
  ['U85110CT2010SGC022089', 'Chhattisgarh', '2010'],
  ['U86100TS2023PTC178306', 'Telangana', '2023'],
  ['U74900TS1998PTC174406', 'Telangana', '1998'],
  ['U35105OD2024PTC044956', 'Odisha', '2024'],
])('decodes the published jurisdiction and year of %s', (input,state,year) => {
  expect(check(input)).toMatchObject({kind:'CIN',fields:{state,year},issues:[]})
})
it.each(['U46593JK2024PTC016378', 'U62011JK1998PTC123456'])(
  'warns about JK location ambiguity independently of year in %s', input => {
    const row = check(input)
    expect(row.issues).toMatchObject([{code:'JURISDICTION_AMBIGUOUS',category:'warning',position:7}])
    expect(row.issues[0]?.message).toMatch(/Ladakh/)
    expect(statusOf(row)).toEqual({valid:true, needsReview:true})
  })
it('rejects an unsupported type by itself', () => {
  const row = check('U62011KA2020XYZ123456')
  expect(row.issues).toMatchObject([{code:'TYPE_UNKNOWN',category:'domain'}])
  expect(statusOf(row).valid).toBe(false)
})
it('recognizes an otherwise intact CIN with only the listing letter wrong', () => {
  const row = check('X17110MH1973PLC019786')
  expect(row.issues).toMatchObject([{code:'LISTING_INVALID',position:1}])
})
it('keeps zeros in an observed industry and registration', () => {
  expect(check('U00000WB1918PLC001406').fields)
    .toMatchObject({industry:'00000',registration:'001406'})
})
it('respects the caller year instead of hardcoding a release date', () => {
  const value = 'U62011KA2099PTC123456'
  expect(check(value).issues[0]?.code).toBe('YEAR_FUTURE')
  expect(processBatch(value,2099).summary.valid).toBe(1)
})
