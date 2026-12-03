export function recordValue(row, fields) {
  return fields.map((field) => row?.[field]).find((value) => value != null && value !== '')
}

export function serviceEmployeeMiddleName(employee) {
  const sources = [
    employee,
    employee?.personal_info,
    employee?.personalInfo,
    employee?.employee_profile,
    employee?.employeeProfile,
  ]
  const fields = [
    'Middlename',
    'middlename',
    'MiddleName',
    'middleName',
    'middle_name',
    'MiddleInitial',
    'middleInitial',
    'middle_initial',
  ]
  for (const source of sources) {
    for (const field of fields) {
      const value = source?.[field]
      if (typeof value === 'string' && value.trim()) return value.trim()
    }
  }
  return ''
}

export function chronologicalServiceRows(rows) {
  const timestamp = (row) => {
    const value = recordValue(row, ['from_date', 'FromDate', 'fromDate'])
    const time = value ? Date.parse(value) : NaN
    return Number.isFinite(time) ? time : Infinity
  }
  return [...rows].sort((a, b) => timestamp(a) - timestamp(b))
}

export function shortServiceStatus(row) {
  if (row?.__filler) return ''
  const raw = recordValue(row, ['status', 'Status', 'stat_code', 'StatCode'])
  const label = String(
    raw && typeof raw === 'object'
      ? (raw.description ?? raw.name ?? raw.status_name ?? raw.code ?? '')
      : (raw ?? ''),
  ).trim()
  const labels = {
    ELECTIVE: 'Elec',
    CASUAL: 'Cas',
    CONTRACTUAL: 'Cont',
    PERMANENT: 'Perm',
    TEMPORARY: 'Temp',
    COTERMINOUS: 'Cot',
    'CO-TERMINOUS': 'Cot',
    'JOB ORDER': 'JO',
    'CONTRACT OF SERVICE': 'COS',
    HONORARIUM: 'Hon',
    SUBSTITUTE: 'Sub',
    PROVISIONAL: 'Prov',
  }
  return labels[label.toUpperCase()] || label
}

export function serviceTermNote(row) {
  if (row?.__filler) return ''
  const cause = String(
    recordValue(row, ['separation_cause', 'sep_cause', 'SepCause', 'sepCause']) || '',
  )
  const normalized = cause.toLowerCase().replace(/[^a-z]/g, '')
  const label = { endofterm: 'End Of Term', reelected: 'Re-Elected', reelection: 'Re-Elected' }[
    normalized
  ]
  const date = recordValue(row, ['separation_date', 'sep_date', 'SepDate', 'sepDate'])
  if (!label || !date) return ''
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ''
  const formatted = parsed.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: '2-digit',
    timeZone: 'UTC',
  })
  return `${formatted} - *** ${label} ***`
}
