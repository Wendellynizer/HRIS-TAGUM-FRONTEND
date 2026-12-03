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
