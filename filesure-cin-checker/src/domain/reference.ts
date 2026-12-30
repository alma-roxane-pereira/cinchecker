// Evidence IDs refer to docs/research.md. These are supported codes only.
const merged = 'Dadra and Nagar Haveli and Daman and Diu'

// R5 secondary guide, with additional observed examples below.
export const jurisdictions: Readonly<Partial<Record<string, string>>> = Object.freeze({
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh',
  AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CG: 'Chhattisgarh', DL: 'Delhi',
  GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana', JH: 'Jharkhand',
  JK: 'Jammu and Kashmir', // R19, warn for every year
  KA: 'Karnataka', KL: 'Kerala', LD: 'Lakshadweep',
  MH: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur', MP: 'Madhya Pradesh',
  MZ: 'Mizoram', NL: 'Nagaland', OR: 'Odisha', PB: 'Punjab', PY: 'Puducherry',
  RJ: 'Rajasthan', SK: 'Sikkim', TG: 'Telangana', TN: 'Tamil Nadu',
  TR: 'Tripura', UP: 'Uttar Pradesh', UT: 'Uttarakhand', WB: 'West Bengal',
  DD: merged, DN: merged, // R5, R13
  LH: 'Ladakh', // R11
  UR: 'Uttarakhand', // R12
  PN: 'Maharashtra', // R3, R14
  TZ: 'Tamil Nadu', // R7, R8
  CT: 'Chhattisgarh', // R15
  TS: 'Telangana', // R16, R17
  OD: 'Odisha', // R18
})

export const stateNotes: Readonly<Partial<Record<string, string>>> = Object.freeze({
  DD: 'Historical Daman and Diu code',
  DN: 'Historical Dadra and Nagar Haveli code, also observed after the merger',
  OR: 'Formerly Orissa',
  PN: 'Pune jurisdiction',
  TZ: 'Coimbatore jurisdiction',
})

// R2 and R10 common meanings. R5 supports OPC. FLC requires a subtype warning.
export const companyTypes: Readonly<Partial<Record<string, string>>> = Object.freeze({
  PLC: 'Public limited company',
  PTC: 'Private limited company',
  OPC: 'One Person Company',
  GOI: 'Central government company',
  SGC: 'State government company',
  FTC: 'Foreign-linked private limited company',
  FLC: 'Public limited company',
  NPL: 'Not-for-profit company',
  GAP: 'Public association company',
  GAT: 'Private association company',
  ULL: 'Public unlimited-liability company',
  ULT: 'Private unlimited-liability company',
})
