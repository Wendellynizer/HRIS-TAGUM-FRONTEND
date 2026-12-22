export const SALARY_TABLE_STATUSES = new Set(['CONTRACTUAL', 'HONORARIUM'])
export const WORKING_DAYS_PER_MONTH = 22
export const MONTHS_PER_YEAR = 12

export function usesSalariesTable(status) {
  return SALARY_TABLE_STATUSES.has(normalizeStatus(status))
}

export function isDailyRateStatus(status) {
  return normalizeStatus(status) === 'CONTRACTUAL'
}

export function normalizeStatus(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
}

export function normalizeGradeKey(value) {
  return String(value ?? '')
    .trim()
    .replace(/^SG\s*-?\s*/i, '')
    .toUpperCase()
}

export function normalizeStepKey(value) {
  return String(value ?? '').replace(/\D/g, '')
}

function roundCurrency(value) {
  return Number((Number(value) || 0).toFixed(2))
}

export function flattenSalarySchedules(responseData) {
  const paginated = responseData?.data ?? responseData
  const rows = Array.isArray(paginated) ? paginated : (paginated?.data ?? [])

  return rows.flatMap((row) =>
    Array.from({ length: 8 }, (_, index) => {
      const step = index + 1
      const rate = row[`step${step}`]
      return rate === null || rate === undefined
        ? []
        : {
            // The salary-schedule API returns SQL Server column names.
            status: row.status ?? row.Status,
            grade: row.salary_grade ?? row.Grade,
            steps: step,
            rate,
          }
    }).flat(),
  )
}

export function salaryScheduleMatchesStatus(scheduleStatus, selectedStatus) {
  const selected = normalizeStatus(selectedStatus)
  if (!selected) return true

  return String(scheduleStatus || '')
    .split(':')
    .some((status) => normalizeStatus(status) === selected)
}

export function getAppointmentSalaryGradeOptions({ status, salaries = [], salarySchedules = [] }) {
  const source = usesSalariesTable(status)
    ? salaries
    : salarySchedules.filter((schedule) => salaryScheduleMatchesStatus(schedule.status, status))

  const grades = source.map((item) => String(item?.grade ?? '').trim()).filter(Boolean)

  return [...new Set(grades)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
}

export function getAppointmentStepOptions({
  status,
  salaryGrade,
  salaries = [],
  salarySchedules = [],
}) {
  const normalizedStatus = normalizeStatus(status)
  const gradeKey = normalizeGradeKey(salaryGrade)

  if (!normalizedStatus || !gradeKey) return []

  const steps = usesSalariesTable(normalizedStatus)
    ? salaries
        .filter((item) => normalizeGradeKey(item?.grade) === gradeKey)
        .map((item) => normalizeStepKey(item?.step))
    : salarySchedules
        .filter(
          (schedule) =>
            salaryScheduleMatchesStatus(schedule.status, normalizedStatus) &&
            normalizeGradeKey(schedule.grade) === gradeKey,
        )
        .map((schedule) => normalizeStepKey(schedule?.steps))

  return [...new Set(steps.filter(Boolean))]
    .sort((a, b) => Number(a) - Number(b))
    .map((step) => `Step ${step}`)
}

export function getAppointmentBaseRate({
  status,
  salaryGrade,
  step,
  salaries = [],
  salarySchedules = [],
}) {
  const normalizedStatus = normalizeStatus(status)
  const gradeKey = normalizeGradeKey(salaryGrade)
  const stepKey = normalizeStepKey(step)

  if (!gradeKey || !stepKey) return 0

  if (usesSalariesTable(normalizedStatus)) {
    const match = salaries.find(
      (item) =>
        normalizeGradeKey(item?.grade) === gradeKey && normalizeStepKey(item?.step) === stepKey,
    )
    return Number(match?.rate || 0)
  }

  const schedule = salarySchedules.find(
    (item) =>
      normalizeGradeKey(item?.grade) === gradeKey &&
      normalizeStepKey(item?.steps) === stepKey &&
      salaryScheduleMatchesStatus(item?.status, normalizedStatus),
  )
  return Number(schedule?.rate || 0)
}

export function getAppointmentSalaryBreakdown({
  status,
  salaryGrade,
  step,
  salaries = [],
  salarySchedules = [],
}) {
  const rate = getAppointmentBaseRate({ status, salaryGrade, step, salaries, salarySchedules })
  if (!rate) return { daily: 0, monthly: 0, annual: 0 }

  if (isDailyRateStatus(status)) {
    const daily = roundCurrency(rate)
    const monthly = roundCurrency(daily * WORKING_DAYS_PER_MONTH)
    return {
      daily,
      monthly,
      annual: roundCurrency(monthly * MONTHS_PER_YEAR),
    }
  }

  const monthly = roundCurrency(rate)
  return {
    daily: roundCurrency(monthly / WORKING_DAYS_PER_MONTH),
    monthly,
    annual: roundCurrency(monthly * MONTHS_PER_YEAR),
  }
}
