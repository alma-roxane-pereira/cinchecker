// The application samples this clock once per check, outside the domain.
const yearFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn',
})

export function kolkataYear(instant = new Date()): number {
  return Number(yearFormat.format(instant))
}
