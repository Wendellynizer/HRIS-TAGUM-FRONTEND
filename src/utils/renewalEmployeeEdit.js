import { serviceRecordRates } from './serviceRecordRates.js'

const BLANK_DISPLAY = '—'

export function cleanRenewalField(value) {
  const text = String(value ?? '').trim()
  return text === BLANK_DISPLAY ? '' : text
}

export function normalizeStepValue(value) {
  const text = String(value ?? '').trim()
  if (!text) return ''
  return text.replace(/^Step\s+/i, '').trim()
}

function parseNumericRate(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (value == null || value === '') return 0
  const cleaned = String(value).replace(/,/g, '').trim()
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

export function extractEmployeeRates(employee = {}) {
  return serviceRecordRates({
    ...employee,
    daily_rate: parseNumericRate(
      employee.daily_rate ??
        employee.rate_day ??
        employee.rate_per_day ??
        employee.daily_wage ??
        employee.rateDay ??
        employee.RateDay,
    ),
    monthly_rate: parseNumericRate(
      employee.monthly_rate ??
        employee.rate_month ??
        employee.rate_per_month ??
        employee.rate_monthly ??
        employee.rate_mon ??
        employee.RateMon ??
        employee.salary,
    ),
    annual_rate: parseNumericRate(
      employee.annual_rate ??
        employee.rate_year ??
        employee.rate_yearly ??
        employee.rate_annual ??
        employee.RateYear,
    ),
  })
}

export function computeRatesFromField(sourceField, value) {
  const round = (num) => Number((Number(num) || 0).toFixed(2))
  const numeric = Math.max(0, Number(value) || 0)

  if (sourceField === 'daily') {
    const daily = round(numeric)
    const monthly = round(daily * 22)
    return {
      daily_rate: daily,
      monthly_rate: monthly,
      annual_rate: round(monthly * 12),
    }
  }

  if (sourceField === 'monthly') {
    const monthly = round(numeric)
    return {
      daily_rate: round(monthly / 22),
      monthly_rate: monthly,
      annual_rate: round(monthly * 12),
    }
  }

  const annual = round(numeric)
  const monthly = round(annual / 12)
  return {
    daily_rate: round(monthly / 22),
    monthly_rate: monthly,
    annual_rate: annual,
  }
}

export function resolveCurrentEmployeeRates(employee = {}) {
  if (
    employee.current_daily_rate != null ||
    employee.current_monthly_rate != null ||
    employee.current_annual_rate != null
  ) {
    return serviceRecordRates({
      daily_rate: employee.current_daily_rate,
      monthly_rate: employee.current_monthly_rate,
      annual_rate: employee.current_annual_rate,
    })
  }
  return extractEmployeeRates(employee)
}

export function applyRenewalEmployeeEdits(employee = {}, edits = {}) {
  const currentRates = resolveCurrentEmployeeRates(employee)
  const daily = Number(edits.daily_rate ?? 0)
  const monthly = Number(edits.monthly_rate ?? 0)
  const annual = Number(edits.annual_rate ?? 0)
  const round = (num) => Number((Number(num) || 0).toFixed(2))

  const normalizedDaily = round(daily)
  const normalizedMonthly = round(monthly)
  const normalizedAnnual = round(annual)
  const salaryGrade = cleanRenewalField(edits.salary_grade)
  const step = normalizeStepValue(edits.step)

  return {
    ...employee,
    designation: cleanRenewalField(edits.designation) || employee.designation || BLANK_DISPLAY,
    salary_grade: salaryGrade,
    grade: salaryGrade,
    step,
    current_daily_rate: currentRates.daily_rate,
    current_monthly_rate: currentRates.monthly_rate,
    current_annual_rate: currentRates.annual_rate,
    daily_rate: normalizedDaily,
    rate_day: normalizedDaily,
    monthly_rate: normalizedMonthly,
    rate_month: normalizedMonthly,
    annual_rate: normalizedAnnual,
    rate_year: normalizedAnnual,
    renewal_edited: true,
  }
}

export function buildRenewalEmployeeOverride(employee = {}) {
  const rates = extractEmployeeRates(employee)
  const salaryGrade = cleanRenewalField(
    employee.salary_grade ?? employee.grade ?? employee.grades ?? employee.salaryGrade,
  )
  const step = normalizeStepValue(employee.step ?? employee.steps ?? employee.step_no)

  return {
    control_no: String(employee.pmis || employee.control_no || employee.id || ''),
    designation: cleanRenewalField(employee.designation),
    salary_grade: salaryGrade || undefined,
    step: step ? step.replace(/\D/g, '') || step : undefined,
    rate_day: rates.daily_rate,
    rate_month: rates.monthly_rate,
    rate_year: rates.annual_rate,
  }
}
