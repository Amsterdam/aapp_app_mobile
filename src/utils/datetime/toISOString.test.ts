import {toISOString} from '@/utils/datetime/toISOString'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('toISOString', () => {
  it('converts a zoned date-time to a UTC ISO string with milliseconds', () => {
    expect(toISOString(toZonedDateTime('2026-08-19T14:10:50.402+02:00'))).toBe(
      '2026-08-19T12:10:50.402Z',
    )
  })
})
