import assert from 'node:assert/strict'
import test from 'node:test'
import { getEmployeeAge, getEmployeeAgeData } from '../src/utils/employeeAge.js'

const now = new Date('2026-12-02T04:00:00Z')

test('reaches 65 on the birthday, with birthdays before and after today handled correctly', () => {
  assert.equal(getEmployeeAge({ birthdate: '1961-12-03' }, now), 64)
  assert.equal(getEmployeeAge({ birthdate: '1961-12-02' }, now), 65)
  assert.equal(getEmployeeAge({ birthdate: '1961-12-01' }, now), 65)
  assert.equal(getEmployeeAge({ birthdate: '1950-01-01' }, now), 76)
})

test('uses the Manila calendar day and preserves the birthdate in timestamp responses', () => {
  const midnight = new Date('2026-12-01T16:00:00Z')
  assert.equal(getEmployeeAge({ birthdate: '1961-12-02T00:00:00.000Z' }, midnight), 65)
  assert.equal(getEmployeeAge({ birthdate: '1961-12-02 00:00:00' }, midnight), 65)
  assert.equal(getEmployeeAge({ birthdate: '1961-12-02' }, new Date(midnight - 1)), 64)
})

test('missing, invalid, and future dates stay unknown instead of implying an employee is under 65', () => {
  for (const birthdate of [
    null,
    '',
    'invalid',
    '1961-02-29',
    '1961-13-01',
    '0000-00-00',
    '2027-01-01',
  ]) {
    assert.equal(getEmployeeAge({ birthdate }, now), null)
  }
  assert.equal(getEmployeeAge({}, now), null)
  assert.equal(getEmployeeAge({ birthdate: 'invalid', age: 65 }, now), null)
})

test('accepts existing birthdate aliases and a numeric age when no birthdate is supplied', () => {
  for (const key of ['birthdate', 'BirthDate', 'birthDate', 'birth_date', 'date_of_birth', 'dob']) {
    const employee = { [key]: '1961-12-02', age: 64 }
    assert.equal(getEmployeeAge(employee, now), 65)
    assert.equal(getEmployeeAge(getEmployeeAgeData(employee), now), 65)
  }
  assert.equal(getEmployeeAge({ age: '65' }, now), 65)
  assert.equal(getEmployeeAge({ Age: 66 }, now), 66)
  for (const age of [null, undefined, '', ' ', false, -1, 65.5, 'unknown', Infinity]) {
    assert.equal(getEmployeeAge({ age }, now), null)
  }
})

test('handles leap-day birthdays without rounding up early', () => {
  assert.equal(getEmployeeAge({ birthdate: '1960-02-29' }, new Date('2025-02-28T04:00:00Z')), 64)
  assert.equal(getEmployeeAge({ birthdate: '1960-02-29' }, new Date('2025-03-01T04:00:00Z')), 65)
})
