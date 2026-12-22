const REGULAR_SCHEDULE_STATUSES = new Set([
  'REGULAR',
  'PERMANENT',
  'ELECTIVE',
  'CO-TERMINOUS',
  'COTERMINOUS',
  'APPOINTED',
  'TEMPORARY',
])

export function extractLookupArray(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.data)) return payload.data.data
  return []
}

export function normalizeComparisonText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase()
}

export function normalizeNumericKey(value) {
  const text = String(value ?? '').trim()
  if (!text) return ''
  const digits = text.replace(/\D+/g, '')
  if (digits && /^\d+$/.test(text)) return String(Number(text))
  return text.toUpperCase()
}

export function lookupDescription(option) {
  if (typeof option === 'string') return option.trim()
  return String(
    option?.description ??
      option?.Descriptions ??
      option?.name ??
      option?.label ??
      option?.office_name ??
      option?.division_name ??
      option?.section_name ??
      '',
  ).trim()
}

export function lookupCode(options, selectedValue) {
  const value = normalizeComparisonText(selectedValue)
  if (!value || !Array.isArray(options)) return ''

  const option = options.find(
    (item) =>
      normalizeComparisonText(lookupDescription(item)) === value ||
      itemCodes(item).some((code) => normalizeComparisonText(code) === value),
  )

  return itemCodes(option)[0] ?? ''
}

export function itemCodes(option) {
  if (!option || typeof option !== 'object') return []
  return [
    option.code,
    option.Codes,
    option.branch_code,
    option.office_code,
    option.status_code,
    option.designation_code,
    option.division_code,
    option.section_code,
    option.bran_code,
    option.off_code,
    option.stat_code,
    option.desig_code,
    option.div_code,
    option.sec_code,
  ]
    .map((code) => String(code ?? '').trim())
    .filter(Boolean)
}

export function findLookupOption(options, selectedValue, fallbackCode = '') {
  if (!Array.isArray(options) || !options.length) return null

  const normalizedValue = normalizeComparisonText(selectedValue)
  const normalizedFallback = normalizeComparisonText(fallbackCode)

  if (normalizedValue) {
    const byDescription = options.find(
      (item) => normalizeComparisonText(lookupDescription(item)) === normalizedValue,
    )
    if (byDescription) return byDescription

    const byCode = options.find((item) =>
      itemCodes(item).some((code) => normalizeComparisonText(code) === normalizedValue),
    )
    if (byCode) return byCode
  }

  if (normalizedFallback && normalizedFallback !== 'n/a') {
    return (
      options.find((item) =>
        itemCodes(item).some((code) => normalizeComparisonText(code) === normalizedFallback),
      ) ?? null
    )
  }

  return null
}

function normalizeStatusToken(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ')
}

export function scheduleMatchesStatus(scheduleStatus, formStatus) {
  if (!scheduleStatus || !formStatus) return false

  const target = normalizeStatusToken(formStatus)
  const parts = String(scheduleStatus)
    .split(':')
    .map((part) => normalizeStatusToken(part))
    .filter(Boolean)

  if (parts.includes(target)) return true
  if (REGULAR_SCHEDULE_STATUSES.has(target)) {
    return parts.some((part) => REGULAR_SCHEDULE_STATUSES.has(part))
  }
  return false
}

export function normalizeSalarySchedules(payload) {
  const rows = extractLookupArray(payload)
  const normalized = []

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue

    const status = String(row.status ?? row.Status ?? '').trim()
    const grade = row.grade ?? row.salary_grade ?? row.Grade ?? ''
    const rawStep = row.steps ?? row.step ?? row.step_no ?? row.step_number

    if (rawStep !== undefined && rawStep !== null && String(rawStep).trim() !== '') {
      normalized.push({
        ...row,
        status,
        grade: String(grade).trim(),
        steps: String(rawStep).trim(),
        rate: Number(row.rate ?? row.salary ?? row.amount ?? 0),
      })
      continue
    }

    // Matrix rows from /libraries/salary-schedules expose step1..step8 columns.
    for (let step = 1; step <= 8; step += 1) {
      const rate = row[`step${step}`]
      if (rate === undefined || rate === null || Number(rate) <= 0) continue
      normalized.push({
        ...row,
        status,
        grade: String(grade).trim(),
        steps: String(step),
        rate: Number(rate),
      })
    }
  }

  return normalized
}

function sortNumericLabels(values) {
  return [...values].sort((a, b) => {
    const numA = Number(a)
    const numB = Number(b)
    if (Number.isFinite(numA) && Number.isFinite(numB)) return numA - numB
    return String(a).localeCompare(String(b))
  })
}

function matchingSchedulesForStatus(salarySchedules, status) {
  const rows = Array.isArray(salarySchedules) ? salarySchedules : []
  if (!rows.length) return []

  if (String(status ?? '').trim()) {
    const matched = rows.filter((s) => scheduleMatchesStatus(s.status, status))
    if (matched.length) return matched
  }

  return rows
}

export function getSalaryGradeOptions(salarySchedules, status) {
  const source = matchingSchedulesForStatus(salarySchedules, status)
  const grades = new Set(source.map((s) => String(s.grade ?? '').trim()).filter(Boolean))
  return sortNumericLabels(grades)
}

export function getStepOptions(salarySchedules, status, salaryGrade) {
  const source = matchingSchedulesForStatus(salarySchedules, status)
  const gradeKey = normalizeNumericKey(salaryGrade)

  const gradeMatches = gradeKey
    ? source.filter((s) => normalizeNumericKey(s.grade) === gradeKey)
    : []
  const stepSource = gradeMatches.length ? gradeMatches : source

  const steps = new Set(stepSource.map((s) => String(s.steps ?? '').trim()).filter(Boolean))
  return sortNumericLabels(steps)
}

export function findMatchingSalarySchedule(salarySchedules, { status, salaryGrade, step }) {
  const rows = Array.isArray(salarySchedules) ? salarySchedules : []
  const gradeKey = normalizeNumericKey(salaryGrade)
  const stepKey = normalizeNumericKey(step)
  if (!gradeKey || !stepKey) return null

  return (
    rows.find(
      (s) =>
        scheduleMatchesStatus(s.status, status) &&
        normalizeNumericKey(s.grade) === gradeKey &&
        normalizeNumericKey(s.steps) === stepKey,
    ) ?? null
  )
}
