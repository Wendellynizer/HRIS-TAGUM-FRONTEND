import assert from 'node:assert/strict'
import test from 'node:test'
import { buildRenewalOverview } from '../src/utils/renewalOverview.js'

const now = new Date('2026-12-01T04:00:00Z')
function profile(id, status, end, start = '2026-10-01') {
  return {
    control_no: id,
    surname: 'Employee',
    firstname: id,
    services: {
      status,
      office: 'Office A',
      designation: 'Clerk',
      from_date: start,
      to_date: end,
    },
  }
}
function overview(profiles, options = {}, activeEmployees = profiles) {
  return buildRenewalOverview(profiles, activeEmployees, { now, ...options })
}

test('groups active employees and includes both date boundaries, including the third month', () => {
  const result = overview([
    profile('1', 'CASUAL', '2026-12-01'),
    profile('2', 'CONTRACTUAL', '2027-03-01T00:00:00.000Z'),
    profile('3', 'HONORARIUM', '2027-02-15'),
  ])
  assert.deepEqual(result.period, { from: '2026-12-01', to: '2027-03-01' })
  assert.deepEqual(
    result.cards.map(({ count }) => count),
    [3, 1, 1, 1],
  )
  assert.deepEqual(
    result.cards[0].employees.map(({ pmis }) => pmis),
    ['1', '3', '2'],
  )
  assert.equal(result.cards[2].employees[0].date_to, '2027-03-01')
  assert.equal(result.cards[1].employees[0].office, 'Office A')
})

test('excludes inactive, expired, future, unsupported, undated, and out-of-window employees', () => {
  const profiles = [
    profile('inactive', 'CASUAL', '2026-12-31'),
    profile('expired', 'CASUAL', '2026-11-30'),
    profile('outside', 'CASUAL', '2027-03-02'),
    profile('future', 'CASUAL', '2027-01-31', '2026-12-02'),
    profile('permanent', 'PERMANENT', '2026-12-31'),
    profile('missing', 'CASUAL', null),
    profile('invalid', 'CASUAL', '2027-02-30'),
    { control_no: 'no-service' },
  ]
  const result = overview(profiles, {}, profiles.slice(1))
  assert.deepEqual(
    result.cards.map(({ count }) => count),
    [0, 0, 0, 0],
  )
})

test('deduplicates employees, normalizes statuses, and uses active employee names', () => {
  const employee = profile('001', ' casual ', '2026-12-31')
  const result = overview([employee, employee], {}, [
    { control_no: '001', fullname: 'Test Employee' },
  ])
  assert.equal(result.cards[0].count, 1)
  assert.equal(result.cards[1].count, 1)
  assert.equal(result.cards[1].employees[0].name, 'Test Employee')
  assert.equal(result.cards[1].employees[0].pmis, '001')
})

test('uses the Philippine calendar date and clamps the end to the target month', () => {
  const result = overview([], { now: new Date('2026-11-30T16:00:00Z') })
  assert.equal(result.period.from, '2026-12-01')
  const monthEnd = overview([], { now: new Date('2026-11-30T04:00:00Z') })
  assert.equal(monthEnd.period.to, '2027-02-28')
})
