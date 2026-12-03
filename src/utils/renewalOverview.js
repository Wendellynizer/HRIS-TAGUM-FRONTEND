import { getEmployeeAgeData } from './employeeAge.js'

function dateOnly(value) {
  const text = typeof value === 'string' ? value.slice(0, 10) : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null
  const date = new Date(`${text}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text ? text : null
}

export function buildRenewalOverview(
  profiles,
  activeEmployees,
  { months = 3, now = new Date() } = {},
) {
  const from = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  const end = new Date(`${from}T00:00:00Z`)
  const day = end.getUTCDate()
  end.setUTCMonth(end.getUTCMonth() + months, 1)
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate()
  end.setUTCDate(Math.min(day, lastDay))
  const to = end.toISOString().slice(0, 10)
  const activeById = new Map(
    activeEmployees.map((employee) => [String(employee.control_no), employee]),
  )
  const employeesById = new Map()

  for (const profile of profiles) {
    const id = String(profile.control_no || '')
    const active = activeById.get(id)
    const service = profile.services
    const status = String(service?.status || '')
      .trim()
      .toUpperCase()
    const dateFrom = dateOnly(service?.from_date)
    const dateTo = dateOnly(service?.to_date)
    if (!active || !['CASUAL', 'CONTRACTUAL', 'HONORARIUM'].includes(status)) continue
    if (!dateFrom || dateFrom > from || !dateTo || dateTo < from || dateTo > to) continue

    employeesById.set(id, {
      ...getEmployeeAgeData(profile),
      id,
      pmis: id,
      name:
        active.fullname ||
        [profile.surname, [profile.firstname, profile.middlename].filter(Boolean).join(' ')]
          .filter(Boolean)
          .join(', '),
      office: service.office,
      designation: service.designation,
      date_from: dateFrom,
      date_to: dateTo,
      status,
    })
  }

  const employees = [...employeesById.values()].sort((a, b) => a.date_to.localeCompare(b.date_to))
  return {
    period: { from, to },
    cards: ['all', 'casual', 'contractual', 'honorarium'].map((key) => {
      const rows =
        key === 'all'
          ? employees
          : employees.filter((employee) => employee.status === key.toUpperCase())
      return { key, count: rows.length, employees: rows }
    }),
  }
}
