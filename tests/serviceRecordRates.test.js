import assert from 'node:assert/strict'
import test from 'node:test'
import { serviceRecordRates } from '../src/utils/serviceRecordRates.js'

test('calculates missing rates for the daily-only legacy record', () => {
  assert.deepEqual(
    serviceRecordRates({ rate_day: '569.00', rate_month: null, rate_year: '0.00' }),
    {
      daily_rate: 569,
      monthly_rate: 12518,
      annual_rate: 150216,
    },
  )
})

test('preserves independently saved rates without mutating the record', () => {
  const row = { RateDay: 569, RateMon: 12000, RateYear: 149652 }
  assert.deepEqual(serviceRecordRates(row), {
    daily_rate: 569,
    monthly_rate: 12000,
    annual_rate: 149652,
  })
  assert.deepEqual(row, { RateDay: 569, RateMon: 12000, RateYear: 149652 })
})

test('supports monthly or annual sources and rounds to cents', () => {
  assert.deepEqual(serviceRecordRates({ monthly_rate: 10000 }), {
    daily_rate: 454.55,
    monthly_rate: 10000,
    annual_rate: 120000,
  })
  assert.deepEqual(serviceRecordRates({ annual_rate: 120000 }), {
    daily_rate: 454.55,
    monthly_rate: 10000,
    annual_rate: 120000,
  })
})

test('leaves unavailable or invalid rates at zero', () => {
  assert.deepEqual(serviceRecordRates({ rate_day: 'invalid' }), {
    daily_rate: 0,
    monthly_rate: 0,
    annual_rate: 0,
  })
})
