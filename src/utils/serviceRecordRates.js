const fields = {
  daily_rate: ['daily_rate', 'rate_day', 'daily', 'rateDay', 'RateDay'],
  monthly_rate: ['monthly_rate', 'rate_mon', 'rate_month', 'monthly', 'salary', 'RateMon'],
  annual_rate: ['annual_rate', 'rate_year', 'rate_annual', 'annual', 'RateYear'],
}

// Match the service-record editor: 22 paid days per month, 12 months per year.
export function serviceRecordRates(row = {}) {
  const read = (key) =>
    fields[key]
      .map((field) => Number(row?.[field]))
      .find((value) => Number.isFinite(value) && value > 0) || 0
  const round = (value) => Number(value.toFixed(2))
  const daily = read('daily_rate')
  const monthly = read('monthly_rate')
  const annual = read('annual_rate')
  const resolvedMonthly = monthly || (daily ? round(daily * 22) : round(annual / 12))
  return {
    daily_rate: daily || round(resolvedMonthly / 22),
    monthly_rate: resolvedMonthly,
    annual_rate: annual || round(resolvedMonthly * 12),
  }
}
