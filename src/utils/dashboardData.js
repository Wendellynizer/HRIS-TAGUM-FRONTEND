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
    // {
    //   label: 'Unspecified',
    //   value: Math.max(0, total - male - female),
    //   tone: 'unspecified',
    //   color: 'blue-grey-5',
    // },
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

export const LEAVE_COLOR_PALETTE = [
  { color: '#f59e0b', textColor: '#b45309', softBg: '#fffbeb', softBorder: '#fde68a' },
  { color: '#0ea5e9', textColor: '#0369a1', softBg: '#f0f9ff', softBorder: '#bae6fd' },
  { color: '#8b5cf6', textColor: '#6d28d9', softBg: '#f5f3ff', softBorder: '#ddd6fe' },
  { color: '#ec4899', textColor: '#be185d', softBg: '#fdf2f8', softBorder: '#fbcfe8' },
  { color: '#14b8a6', textColor: '#0f766e', softBg: '#f0fdfa', softBorder: '#99f6e4' },
  { color: '#6366f1', textColor: '#4338ca', softBg: '#eef2ff', softBorder: '#c7d2fe' },
  { color: '#f97316', textColor: '#c2410c', softBg: '#fff7ed', softBorder: '#fed7aa' },
  { color: '#06b6d4', textColor: '#0e7490', softBg: '#ecfeff', softBorder: '#a5f3fc' },
  { color: '#a855f7', textColor: '#7e22ce', softBg: '#faf5ff', softBorder: '#e9d5ff' },
  { color: '#84cc16', textColor: '#4d7c0f', softBg: '#f7fee7', softBorder: '#d9f99d' },
]

const SPECIAL_LEAVE_LABELS = {
  ON_LEAVE: 'On Leave',
  ON_LEAVE_AM: 'On Leave (AM)',
  ON_LEAVE_PM: 'On Leave (PM)',
  HALF_DAY: 'Half-Day Leave',
  VL: 'Vacation Leave',
  SL: 'Sick Leave',
  SPL: 'Special Privilege Leave',
  FL: 'Forced Leave',
  CTO: 'Compensatory Time-Off',
}

function formatLeaveLabel(rawLabel) {
  const trimmed = String(rawLabel ?? '').trim()
  if (!trimmed) return 'Unspecified Leave'

  const upper = trimmed.toUpperCase()
  if (SPECIAL_LEAVE_LABELS[upper]) return SPECIAL_LEAVE_LABELS[upper]

  // Humanize SCREAMING_SNAKE_CASE codes while keeping already formatted names intact.
  if (/^[A-Z0-9]+(?:_[A-Z0-9]+)+$/.test(trimmed)) {
    return trimmed
      .toLowerCase()
      .split('_')
      .map((word) =>
        word === 'am' || word === 'pm'
          ? `(${word.toUpperCase()})`
          : `${word[0].toUpperCase()}${word.slice(1)}`,
      )
      .join(' ')
  }

  return trimmed
}

function extractRawLeaveSource(data, explicitBreakdown) {
  if (explicitBreakdown !== undefined && explicitBreakdown !== null) {
    return explicitBreakdown
  }
  if (!data || typeof data !== 'object') return null

  const candidateKeys = [
    'on_leave_breakdown',
    'leave_breakdown',
    'leaves_breakdown',
    'on_leave_types',
    'leave_types',
    'leave_counts',
    'on_leave_details',
    'leaves',
  ]

  for (const key of candidateKeys) {
    if (data[key] !== undefined && data[key] !== null) {
      return data[key]
    }
  }

  return null
}

export function normalizeLeaveBreakdown(data = null, explicitBreakdown = null) {
  const onLeaveTotal = Math.max(Number(data?.on_leave_count) || 0, 0)
  const rawSource = extractRawLeaveSource(data, explicitBreakdown)
  const parsed = []

  if (Array.isArray(rawSource)) {
    rawSource.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object') return
      const count = Number(
        entry.count ??
          entry.total ??
          entry.value ??
          entry.employee_count ??
          entry.employees_count ??
          0,
      )
      if (!Number.isFinite(count) || count <= 0) return

      const rawLabel =
        entry.label ??
        entry.leave_type ??
        entry.leave_type_name ??
        entry.type_name ??
        entry.name ??
        entry.description ??
        entry.type ??
        entry.status ??
        entry.code ??
        `Leave Type ${index + 1}`

      const label = formatLeaveLabel(rawLabel)
      const rawKey = entry.key ?? entry.id ?? entry.leave_type_id ?? entry.code ?? label
      parsed.push({
        rawKey: String(rawKey),
        label,
        count,
        customColor: entry.color || null,
      })
    })
  } else if (rawSource && typeof rawSource === 'object') {
    Object.entries(rawSource).forEach(([rawKey, rawValue]) => {
      const isObj = rawValue && typeof rawValue === 'object'
      const count = Number(
        isObj
          ? (rawValue.count ?? rawValue.total ?? rawValue.value ?? rawValue.employee_count ?? 0)
          : rawValue,
      )
      if (!Number.isFinite(count) || count <= 0) return

      const rawLabel = isObj
        ? (rawValue.label ?? rawValue.leave_type ?? rawValue.name ?? rawKey)
        : rawKey

      parsed.push({
        rawKey: String(rawKey),
        label: formatLeaveLabel(rawLabel),
        count,
        customColor: isObj ? rawValue.color || null : null,
      })
    })
  }

  const assignedSum = parsed.reduce((sum, item) => sum + item.count, 0)
  if (onLeaveTotal > assignedSum) {
    parsed.push({
      rawKey: parsed.length > 0 ? 'other_unspecified' : 'unspecified',
      label: parsed.length > 0 ? 'Other / Unspecified' : 'Unspecified Leave',
      count: onLeaveTotal - assignedSum,
      customColor: null,
      isFallback: true,
    })
  }

  const denominator = Math.max(
    onLeaveTotal,
    parsed.reduce((sum, item) => sum + item.count, 0),
  )

  return parsed.map((item, idx) => {
    const palette = LEAVE_COLOR_PALETTE[idx % LEAVE_COLOR_PALETTE.length]
    const color = item.customColor || palette.color
    const percent = denominator > 0 ? Number(((item.count / denominator) * 100).toFixed(2)) : 0
    return {
      key: `leave:${idx}:${item.rawKey}`,
      label: item.label,
      value: item.count,
      count: item.count,
      displayCount: item.count.toLocaleString('en-US'),
      percent,
      color,
      textColor: item.customColor ? item.customColor : palette.textColor,
      softBg: palette.softBg,
      softBorder: palette.softBorder,
      isFallback: Boolean(item.isFallback),
    }
  })
}
