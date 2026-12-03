const statusIcons = {
  REGULAR: 'badge',
  PERMANENT: 'badge',
  CASUAL: 'schedule',
  CONTRACTUAL: 'description',
  'JOB ORDER': 'assignment_ind',
  HONORARIUM: 'payments',
  'CO-TERMINOUS': 'handshake',
  ELECTIVE: 'how_to_reg',
  APPOINTED: 'person_add',
}

export function dashboardKpis(data = {}) {
  const counts =
    data.status_counts ??
    Object.entries(data)
      .filter(([key]) => key.startsWith('total_active_') && key !== 'total_active_employees')
      .map(([key, count]) => {
        const name = key.slice('total_active_'.length)
        const status =
          { permanent: 'REGULAR', coterminous: 'CO-TERMINOUS' }[name] ??
          name.replaceAll('_', ' ').toUpperCase()
        const label =
          { permanent: 'Permanent', contractual: 'Contractual / Job Order' }[name] ?? status
        return { status, label, count }
      })
  return [
    {
      label: 'Total Active',
      value: data.total_active_employees ?? 0,
      icon: 'groups',
      status: null,
    },
    ...counts
      .filter(({ count }) => Number(count) > 0)
      .map(({ status, label, count }) => ({
        label: label || status || 'Unspecified',
        status,
        icon: statusIcons[status] || 'groups',
        value: count,
      })),
  ]
}

// Existing cursor responses do not include totals. Count every matching page.
export async function countDashboardRows(firstPage, fetchNextPage, isCurrent = () => true) {
  let total = firstPage?.data?.length ?? 0
  let cursor = firstPage?.next_cursor
  const seen = new Set()
  while (cursor && isCurrent()) {
    if (seen.has(cursor)) throw new Error('Repeated dashboard cursor')
    seen.add(cursor)
    const page = await fetchNextPage(cursor)
    total += page.data.length
    cursor = page.next_cursor
  }
  return isCurrent() ? total : null
}

export function dashboardAges(data = {}) {
  return [
    ['18_below', '18 - Below'],
    ['18_30', '18 - 30'],
    ['31_40', '31 - 40'],
    ['41_50', '41 - 50'],
    ['51_60', '51 - 60'],
    ['61_64', '61 - 64'],
    ['65_68', '65 - 68'],
    ['69_above', '69+'],
  ].map(([key, label]) => ({ label, value: data.age_distribution?.[`age_${key}`] ?? 0 }))
}

export function dashboardGenders(data = {}) {
  const total = Number(data.total_active_employees ?? 0)
  const male = Number(data.gender_counts?.male ?? 0)
  const female = Number(data.gender_counts?.female ?? 0)
  return [
    { label: 'Male', value: male, tone: 'male', color: 'blue-6' },
    { label: 'Female', value: female, tone: 'female', color: 'pink-6' },
    {
      label: 'Unspecified',
      value: Math.max(0, total - male - female),
      tone: 'unspecified',
      color: 'blue-grey-5',
    },
  ].map((item) => ({ ...item, percent: total ? Math.round((item.value / total) * 1000) / 10 : 0 }))
}

function displayDate(value) {
  if (!value) return '-'
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
}

export function dashboardEmployee(employee) {
  return {
    ...employee,
    id: employee.control_no,
    age: employee.age ?? employee.current_age,
    displayStatus: employee.status,
    birthdateDisplay: displayDate(employee.birth_date),
    retirementDateDisplay: displayDate(employee.retirement_date),
  }
}
