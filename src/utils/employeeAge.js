export const EMPLOYEE_AGE_FLAG_THRESHOLD = 65

// Keep the source birthdate so age can be recalculated when a draft is reopened.
export function getEmployeeAgeData(employee = {}) {
  return {
    birthdate:
      employee.birthdate ||
      employee.BirthDate ||
      employee.birthDate ||
      employee.birth_date ||
      employee.date_of_birth ||
      employee.dob ||
      null,
    age: employee.age ?? employee.Age ?? null,
  }
}

export function getEmployeeAge(employee, now = new Date()) {
  const { birthdate, age } = getEmployeeAgeData(employee)
  if (!birthdate) {
    if (typeof age !== 'number' && (typeof age !== 'string' || !/^\d+$/.test(age.trim()))) {
      return null
    }
    const value = Number(age)
    return Number.isInteger(value) && value >= 0 ? value : null
  }

  // Read the calendar date without shifting a stored birthdate across time zones.
  const match = String(birthdate).match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])/)
  if (!match) return null
  const [, year, month, day] = match
  const date = `${year}-${month}-${day}`
  const parsed = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return null

  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  if (date > today) return null
  return Number(today.slice(0, 4)) - Number(year) - (today.slice(5) < date.slice(5) ? 1 : 0)
}

export function isEmployeeAgeFlagged(employee, now = new Date()) {
  const age = getEmployeeAge(employee, now)
  return age !== null && age >= EMPLOYEE_AGE_FLAG_THRESHOLD
}

export function countFlaggedEmployees(employees = [], now = new Date()) {
  return (employees || []).filter((employee) => isEmployeeAgeFlagged(employee, now)).length
}
