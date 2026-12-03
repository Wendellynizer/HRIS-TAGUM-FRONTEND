export function getRenewalPlantCodePrefix({ officeCode, divisionCode, sectionCode, dateIssued }) {
  const codes = [officeCode, divisionCode, sectionCode].map((code) => String(code ?? '').trim())
  if (codes.some((code) => !code) || !/^\d{4}-\d{2}-\d{2}$/.test(dateIssued || '')) return ''

  const date = new Date(`${dateIssued}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateIssued) return ''

  const [year, month, day] = dateIssued.split('-')
  return `${codes.join('-')}-${month}/${day}/${year}`
}

// Existing codes must come from the selected employment status, across all charges.
export function getNextRenewalPlantCode(prefix, records) {
  if (!prefix) return ''

  const matchingCodes = records
    .map((record) => record.plant_code ?? record.PlantCode ?? '')
    .filter((code) => code.startsWith(`${prefix}-`) && /^\d+$/.test(code.slice(prefix.length + 1)))
    .sort()
  const last = matchingCodes.at(-1)
  // Match the existing generator's string maximum and three-digit sequence.
  const sequence = last ? Number(last.slice(-3)) + 1 : 1
  return `${prefix}-${String(sequence).padStart(3, '0')}`
}
