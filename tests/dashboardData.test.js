import assert from 'node:assert/strict'
import test from 'node:test'
import {
  dashboardKpis,
  dashboardAges,
  dashboardGenders,
  dashboardEmployee,
  normalizeLeaveBreakdown,
} from '../src/utils/dashboardData.js'

test('preserves backend status order while hiding zero-count statuses', () => {
  const cards = dashboardKpis({
    total_active_employees: 120,
    status_counts: [
      { status: 'REGULAR', count: 90 },
      { status: 'CONTRACTUAL', count: 10 },
      { status: 'JOB ORDER', count: 15 },
      { status: 'PROJECT BASED', count: 5 },
      { status: 'CASUAL', count: 0 },
    ],
    total_active_permanent: 999,
  })
  assert.equal(cards[0].value, 120)
  assert.deepEqual(
    cards.slice(1).map(({ label, status, value }) => [label, status, value]),
    [
      ['REGULAR', 'REGULAR', 90],
      ['CONTRACTUAL', 'CONTRACTUAL', 10],
      ['JOB ORDER', 'JOB ORDER', 15],
      ['PROJECT BASED', 'PROJECT BASED', 5],
    ],
  )
  assert.equal(cards.find((card) => card.status === 'PROJECT BASED').icon, 'groups')
})

test('preserves backend total field order and hides numeric and string zero counts', () => {
  const cards = dashboardKpis({
    total_active_employees: 12,
    total_active_elective: 2,
    total_active_appointed: 0,
    total_active_coterminous: 3,
    total_active_permanent: 7,
    total_active_casual: '0',
  })
  assert.deepEqual(
    cards.map((card) => card.status),
    [null, 'ELECTIVE', 'CO-TERMINOUS', 'REGULAR'],
  )
})

test('does not invent statuses when backend returns no status counts', () => {
  assert.equal(dashboardKpis().length, 1)
  assert.equal(dashboardKpis({ status_counts: [] }).length, 1)
})

test('reads backend age keys, including the differently named 69+ bracket', () => {
  const ages = dashboardAges({
    age_distribution: { age_18_below: 2, age_61_64: 9, age_69_above: 4 },
  })
  assert.deepEqual(
    ages.map((item) => item.value),
    [2, 0, 0, 0, 0, 9, 0, 4],
  )
})

test('derives unspecified gender from full totals, with safe empty percentages', () => {
  const genders = dashboardGenders({
    total_active_employees: 10,
    gender_counts: { male: 4, female: 5 },
  })
  assert.deepEqual(
    genders.map((item) => [item.value, item.percent]),
    [
      [4, 40],
      [5, 50],
      [1, 10],
    ],
  )
  assert.ok(dashboardGenders().every((item) => item.value === 0 && item.percent === 0))
})

test('maps cursor page employees using backend ages and dates', () => {
  const retiring = dashboardEmployee({
    control_no: '00123',
    name: 'Example',
    status: 'REGULAR',
    birth_date: '1962-03-04',
    retirement_date: '2027-03-04',
    current_age: 64,
  })
  assert.equal(retiring.id, '00123')
  assert.equal(retiring.age, 64)
  assert.equal(retiring.birthdateDisplay, 'Mar 4, 1962')
  assert.equal(retiring.retirementDateDisplay, 'Mar 4, 2027')
  assert.equal(retiring.displayStatus, 'REGULAR')
  assert.equal(dashboardEmployee({ age: 70 }).age, 70)
  assert.equal(dashboardEmployee({}).birthdateDisplay, '-')
})

test('derives cards only from the total fields returned by the unchanged backend', () => {
  const cards = dashboardKpis({
    total_active_employees: 12,
    total_active_permanent: 7,
    total_active_contractual: 3,
    total_active_project_based: 2,
  })
  assert.deepEqual(
    cards.map(({ status, value }) => [status, value]),
    [
      [null, 12],
      ['REGULAR', 7],
      ['CONTRACTUAL', 3],
      ['PROJECT BASED', 2],
    ],
  )
  assert.equal(cards[2].label, 'Contractual / Job Order')
})

test('counts all cursor pages rather than treating the displayed page as the total', async () => {
  const { countDashboardRows } = await import('../src/utils/dashboardData.js')
  const cursors = []
  const pages = { a: { data: [3, 4], next_cursor: 'b' }, b: { data: [5], next_cursor: null } }
  assert.equal(
    await countDashboardRows({ data: [1, 2], next_cursor: 'a' }, async (cursor) => {
      cursors.push(cursor)
      return pages[cursor]
    }),
    5,
  )
  assert.deepEqual(cursors, ['a', 'b'])
  assert.equal(await countDashboardRows({ data: [], next_cursor: null }, () => {}), 0)
  assert.equal(
    await countDashboardRows(
      { data: [1], next_cursor: 'a' },
      () => {},
      () => false,
    ),
    null,
  )
})

test('normalizes array and object leave breakdowns with color coding and remainder fallback', () => {
  const fromArray = normalizeLeaveBreakdown({
    on_leave_count: 5,
    leave_breakdown: [
      { leave_type: 'Vacation Leave', count: 2 },
      { leave_type: 'SICK_LEAVE', count: 2 },
      { leave_type: 'Maternity Leave', count: 0 },
    ],
  })
  assert.deepEqual(
    fromArray.map(({ label, count, percent }) => [label, count, percent]),
    [
      ['Vacation Leave', 2, 40],
      ['Sick Leave', 2, 40],
      ['Other / Unspecified', 1, 20],
    ],
  )
  assert.notEqual(fromArray[0].color, fromArray[1].color)
  assert.notEqual(fromArray[1].color, fromArray[2].color)

  const fromObject = normalizeLeaveBreakdown({
    on_leave_count: 3,
    on_leave_breakdown: { ON_LEAVE_AM: 1, VL: 2, SL: 0 },
  })
  assert.deepEqual(
    fromObject.map(({ label, count }) => [label, count]),
    [
      ['On Leave (AM)', 1],
      ['Vacation Leave', 2],
    ],
  )

  const fallbackOnly = normalizeLeaveBreakdown({ on_leave_count: 2 })
  assert.equal(fallbackOnly.length, 1)
  assert.equal(fallbackOnly[0].label, 'Unspecified Leave')
  assert.equal(fallbackOnly[0].count, 2)
  assert.equal(fallbackOnly[0].isFallback, true)

  assert.deepEqual(normalizeLeaveBreakdown({ on_leave_count: 0 }), [])
})
