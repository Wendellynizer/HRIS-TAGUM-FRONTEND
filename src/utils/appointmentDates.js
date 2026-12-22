// Default half-year range matching legacy renewal forms: Jan 1 - Jun 30 or Jul 1 - Dec 31.
export function getCurrentHalfYearRange(now = new Date()) {
  const localDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  const year = localDate.slice(0, 4)
  const month = Number(localDate.slice(5, 7))
  return month <= 6
    ? { from: `${year}-01-01`, to: `${year}-06-30` }
    : { from: `${year}-07-01`, to: `${year}-12-31` }
}

// Appointment periods include their start and end dates.
export function getAppointmentEndDate(from) {
  if (typeof from !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(from)) return ''

  const start = new Date(`${from}T00:00:00.000Z`)
  if (Number.isNaN(start.getTime()) || start.toISOString().slice(0, 10) !== from) return ''

  const end = new Date(start)
  end.setUTCMonth(start.getUTCMonth() + 6, start.getUTCDate() - 1)
  const sixMonthEnd = end.toISOString().slice(0, 10)
  const yearEnd = `${from.slice(0, 4)}-12-31`
  return sixMonthEnd < yearEnd ? sixMonthEnd : yearEnd
}
