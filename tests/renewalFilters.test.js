import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import * as vue from 'vue'
import { parse } from '@vue/compiler-sfc'
import { parse as parseJs } from '@babel/parser'
import BASEURL from '../src/services/baseUrls.js'

const file = readFileSync(new URL('../src/pages/RenewalPage.vue', import.meta.url), 'utf8')
const script = parse(file).descriptor.scriptSetup.content
const imports = parseJs(script, { sourceType: 'module' }).program.body.filter(
  (n) => n.type === 'ImportDeclaration',
)
let body = script
for (const node of [...imports].reverse()) body = body.slice(0, node.start) + body.slice(node.end)
const names = imports.flatMap((n) => n.specifiers.map((s) => s.local.name))
function setup(list = async () => ({ data: { data: [] } })) {
  const calls = []
  const dependencies = {
    ...vue,
    onMounted: () => {},
    useQuasar: () => ({ notify: () => {} }),
    renewalService: {
      list: (p, config) => {
        calls.push(p)
        return list(p, config)
      },
    },
    lookupService: {
      getSections: async () => ({ data: [] }),
      getRenewalCharges: async () => ({ data: ['HON A'] }),
    },
    getEmployeeAgeData: () => ({}),
  }
  const scope = vue.effectScope()
  const state = scope.run(() =>
    new Function(
      ...names,
      body +
        '\nreturn {filters, offices, filteredOffices, employeeRows, requiredFiltersComplete, deduplicateOffices, deduplicateSections, officeOptions, sectionOptions, openRenewalOverview, loadEmployees, saveRenewal, overviewListActive, refreshing, sections, handlePreviousAppointmentFromChange, activeFilters, removeFilter}',
    )(...names.map((n) => dependencies[n] || {})),
  )
  return { ...state, calls, stop: () => scope.stop() }
}
async function flush() {
  await vue.nextTick()
  await Promise.resolve()
  await vue.nextTick()
}

test('status alone does not start an organization-wide candidate fetch', async () => {
  const app = setup()
  app.filters.value.status = 'CONTRACTUAL'
  await flush()
  assert.equal(app.calls.length, 0)
  assert.equal(app.refreshing.value, false)
  assert.equal(app.employeeRows.value.length, 0)
  app.stop()
})

async function completeFilters(app) {
  app.offices.value = [
    {
      office_code: 'OFF',
      description: 'Office A',
      divisions: [{ division_code: 'DIV', description: 'Division A' }],
    },
  ]
  app.filters.value.office = 'OFF'
  await flush()
  app.filters.value.division = 'Division A'
  await flush()
  app.sections.value = [{ section_code: 'SEC', description: 'Section A' }]
  app.filters.value.section = 'Section A'
  await flush()
}

test('filtered list waits for required filters and preserves the renewal endpoint response', async () => {
  const app = setup(async () => ({
    data: { data: [{ control_no: '001', fullname: 'Matching employee', date_to: '12/31/26' }] },
  }))
  app.openRenewalOverview({
    status: 'CASUAL',
    key: 'casual',
    label: 'Casual',
    employees: [{ id: '001', name: 'Matching employee' }],
  })
  await flush()
  app.filters.value.office = 'OFF'
  await flush()
  assert.equal(app.calls.length, 0)
  assert.equal(app.employeeRows.value.length, 1)
  assert.equal(app.employeeRows.value[0].name, 'Matching employee')
  assert.equal(app.overviewListActive.value, true)
  assert.equal(app.requiredFiltersComplete.value, false)
  await completeFilters(app)
  assert.deepEqual(app.calls.at(-1), {
    status: 'CASUAL',
    charges: undefined,
    office_code: 'OFF',
    division_code: 'DIV',
    section_code: 'SEC',
    appointment_from: '',
    appointment_to: '',
  })
  assert.equal(app.employeeRows.value.length, 1)
  assert.equal(app.employeeRows.value[0].dateTo, '12/31/26')
  app.filters.value.section = null
  await flush()
  assert.equal(app.employeeRows.value.length, 1)
  assert.equal(app.requiredFiltersComplete.value, false)
  app.filters.value.status = 'HONORARIUM'
  await flush()
  assert.equal(app.employeeRows.value.length, 0)
  app.stop()
})

test('save requires all filters and applicable charges', async () => {
  const app = setup()
  app.filters.value = {
    status: 'CASUAL',
    office: 'OFF',
    division: 'DIV',
    section: null,
    charges: null,
  }
  assert.equal(app.requiredFiltersComplete.value, false)
  await app.saveRenewal()
  app.filters.value.division = 'DIV'
  app.filters.value.section = 'SEC'
  assert.equal(app.requiredFiltersComplete.value, true)
  app.filters.value.status = 'CONTRACTUAL'
  assert.equal(app.requiredFiltersComplete.value, false)
  app.filters.value.charges = 'PROG A'
  assert.equal(app.requiredFiltersComplete.value, true)
  app.stop()
})

test('duplicate offices merge divisions and distinct same-name offices remain distinguishable', () => {
  const app = setup()
  app.offices.value = app.deduplicateOffices([
    { office_code: 'A', description: 'Office', divisions: [{ division_code: 'D1' }] },
    { office_code: 'A', description: 'Office', divisions: [{ division_code: 'D2' }] },
    { office_code: 'B', description: 'Office', divisions: [] },
  ])
  app.filteredOffices.value = app.offices.value
  assert.equal(app.offices.value.length, 2)
  assert.equal(app.offices.value[0].divisions.length, 2)
  assert.deepEqual(
    app.officeOptions.value.map((o) => o.label),
    ['Office (A)', 'Office (B)'],
  )
  assert.deepEqual(
    app.officeOptions.value.map((o) => o.value),
    ['A', 'B'],
  )
  app.stop()
})

test('duplicate section rows from lookup endpoint are deduplicated in sectionOptions', () => {
  const app = setup()
  app.sections.value = app.deduplicateSections([
    { section_code: '01', description: 'INFORMATION SYSTEMS, RESEARCH DEVELOPMENT AND MAINTENANCE SECTION' },
    { section_code: '01 ', description: 'INFORMATION SYSTEMS, RESEARCH DEVELOPMENT AND MAINTENANCE SECTION' },
    { section_code: '00', description: 'NONE' },
    { section_code: '09', description: 'NONE' },
    { section_code: '02', description: 'RESEARCH AND DEVELOPMENT SECTION' },
    { section_code: '02', description: 'RESEARCH AND DEVELOPMENT SECTION' },
  ])
  assert.deepEqual(
    app.sectionOptions.value.map((s) => s.value),
    [
      'INFORMATION SYSTEMS, RESEARCH DEVELOPMENT AND MAINTENANCE SECTION',
      'NONE',
      'RESEARCH AND DEVELOPMENT SECTION',
    ],
  )
  app.stop()
})

test('previous appointment date filters are sent to renewal endpoint and validated', async () => {
  const app = setup()
  app.filters.value.status = 'CASUAL'
  app.filters.value.appointmentFrom = '2026-07-01'
  app.filters.value.appointmentTo = '2026-12-31'
  await completeFilters(app)
  assert.deepEqual(app.calls.at(-1), {
    status: 'CASUAL',
    charges: undefined,
    office_code: 'OFF',
    division_code: 'DIV',
    section_code: 'SEC',
    appointment_from: '2026-07-01',
    appointment_to: '2026-12-31',
  })
  assert.equal(
    app.activeFilters.value.some((f) => f.key === 'appointmentFrom'),
    true,
  )
  assert.equal(
    app.activeFilters.value.some((f) => f.key === 'appointmentTo'),
    true,
  )
  app.handlePreviousAppointmentFromChange('2027-01-01')
  assert.equal(app.filters.value.appointmentTo, '')
  app.removeFilter('appointmentFrom')
  assert.equal(app.filters.value.appointmentFrom, '')
  app.stop()
})

test('older filter responses cannot replace newer matches', async () => {
  const pending = []
  const signals = []
  const app = setup((params, config) => {
    signals.push(config.signal)
    return new Promise((resolve) => pending.push(resolve))
  })
  app.filters.value.status = 'CASUAL'
  await completeFilters(app)
  app.filters.value.charges = 'Changed'
  await flush()
  assert.equal(signals[0].aborted, true)
  assert.equal(app.employeeRows.value.length, 0)
  pending[1]({ data: { data: [{ control_no: 'new', fullname: 'New' }] } })
  await flush()
  pending[0]({ data: { data: [{ control_no: 'old', fullname: 'Old' }] } })
  await flush()
  assert.equal(app.employeeRows.value[0].id, 'new')
  app.stop()
})

test('renewal service sends all employee requests exclusively to renewal routes', async () => {
  const code = readFileSync(new URL('../src/services/renewalService.js', import.meta.url), 'utf8')
    .replace(/^import .*$/gm, '')
    .replace('export default', 'return')
  const calls = []
  const api = {
    get: async (url) => {
      calls.push(url)
      return { data: [] }
    },
    post: async (url) => {
      calls.push(url)
      return { data: {} }
    },
  }
  const service = new Function('api', 'BASEURL', code)(api, BASEURL)
  await service.list({ status: 'CASUAL' })
  await service.expiringCounts()
  await service.expiringEmployees('CASUAL')
  await service.renew({})
  assert.deepEqual(calls, [
    '/renewals',
    '/renewals/expiring-counts',
    '/renewals/expiring-employees',
    '/renewals/renew',
  ])
  assert.doesNotMatch(script, /appointmentService|fetchRenewalCandidates|getActiveEmployees/)
})
