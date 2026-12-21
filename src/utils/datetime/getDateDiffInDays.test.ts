import {addDateTime} from '@/utils/datetime/addDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {getDateDiffInDays} from '@/utils/datetime/getDateDiffInDays' // Replace with the actual path to your module
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('getDateDiffInDays', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-26T12:00:00+02:00'))
  })
  afterEach(() => {
    jest.useRealTimers()
  })

  it('should return 0 for the same date', () => {
    const today = formatTemporal(toZonedDateTime(), 'YYYY-MM-DD')
    const result = getDateDiffInDays(today)

    expect(result).toBe(0)
  })
  it('should return a positive number for a future date', () => {
    const futureDate = formatTemporal(
      addDateTime(toZonedDateTime(), -5, 'days'),
      'YYYY-MM-DD',
    )
    const result = getDateDiffInDays(futureDate)

    expect(result).toBe(5)
  })
  it('should return a negative number for a past date', () => {
    const pastDate = formatTemporal(
      addDateTime(toZonedDateTime(), 5, 'days'),
      'YYYY-MM-DD',
    )
    const result = getDateDiffInDays(pastDate)

    expect(result).toBe(-4)
  })
  it('should handle date strings in different formats', () => {
    const date1 = '2023-09-12'
    const date2 = '09/12/2023'
    const result1 = getDateDiffInDays(date1)
    const result2 = getDateDiffInDays(date2)

    expect(result1).toBe(result2) // Both dates represent the same day
  })
  it('should handle invalid date strings', () => {
    const invalidDate = 'invalid-date'
    const result = getDateDiffInDays(invalidDate)

    expect(result).toBeNaN() // Invalid date should result in NaN
  })
  it.each(['2026-06-25T13:00:00', '2026-06-25T13:00:00+02:00'])(
    'retains the clock time when calculating whole-day age for %s',
    date => {
      expect(getDateDiffInDays(date)).toBe(0)
    },
  )
})
