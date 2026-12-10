import assert from 'node:assert/strict'
import test from 'node:test'
import {
  serviceEmployeeMiddleName,
  chronologicalServiceRows,
  shortServiceStatus,
  serviceTermNote,
} from '../src/utils/serviceRecordExport.js'

test('reads middle names and initials from supported employee payloads', () => {
  for (const field of [
    'Middlename',
    'middlename',
    'MiddleName',
    'middleName',
    'middle_name',
    'MiddleInitial',
    'middleInitial',
    'middle_initial',
  ]) {
    assert.equal(serviceEmployeeMiddleName({ [field]: ' TAO ' }), 'TAO')
  }
  assert.equal(serviceEmployeeMiddleName({ middlename: ' ', middle_name: 'TAO' }), 'TAO')
  assert.equal(serviceEmployeeMiddleName({ personal_info: { Middlename: 'TAO' } }), 'TAO')
  assert.equal(serviceEmployeeMiddleName(null), '')
})

test('exports oldest first without mutating source, keeping missing dates last', () => {
  const rows = [
    { from_date: '2022-07-01' },
    { FromDate: '2001-08-01' },
    {},
    { from_date: 'invalid' },
  ]
  const sorted = chronologicalServiceRows(rows)
  assert.equal(sorted[0], rows[1])
  assert.equal(sorted[1], rows[0])
  assert.deepEqual(sorted.slice(2), rows.slice(2))
  assert.equal(rows[0].from_date, '2022-07-01')
})

test('abbreviates known statuses and preserves unknown labels', () => {
  assert.equal(shortServiceStatus({ status: 'ELECTIVE' }), 'Elec')
  assert.equal(shortServiceStatus({ Status: 'CASUAL' }), 'Cas')
  assert.equal(shortServiceStatus({ status: { description: 'CONTRACTUAL' } }), 'Cont')
  assert.equal(shortServiceStatus({ status: 'Custom' }), 'Custom')
  assert.equal(shortServiceStatus({ __filler: true }), '')
})

test('formats explicit term causes with their recorded dates', () => {
  assert.equal(
    serviceTermNote({ separation_date: '2022-06-09', separation_cause: 'END OF TERM' }),
    '06/09/22 - *** End Of Term ***',
  )
  assert.equal(
    serviceTermNote({ SepDate: '2022-07-01', SepCause: '*** REELECTED ***' }),
    '07/01/22 - *** Re-Elected ***',
  )
})

test('does not invent term history from appointments or unrelated separation causes', () => {
  assert.equal(serviceTermNote({ from_date: '2022-07-01', status: 'ELECTIVE' }), '')
  assert.equal(serviceTermNote({ separation_cause: 'END OF TERM' }), '')
  assert.equal(serviceTermNote({ separation_date: 'invalid', separation_cause: 'END OF TERM' }), '')
  assert.equal(
    serviceTermNote({ separation_date: '2022-07-01', separation_cause: 'SALARY ADJUSTMENT' }),
    '',
  )
})
