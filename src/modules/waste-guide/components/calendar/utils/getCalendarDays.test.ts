import {getCalendarDays} from '@/modules/waste-guide/components/calendar/utils/getCalendarDays'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {diffDays} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('getCalendarDays', () => {
  const FIXED_DATE = new Date('2026-03-18T12:00:00.000Z')

  beforeAll(() => {
    jest.useFakeTimers()
    jest.setSystemTime(FIXED_DATE)
  })
  afterAll(() => {
    jest.useRealTimers()
  })
  it.each([
    {days: 999, expectedLength: 999},
    {days: 10, expectedLength: 10},
    {days: 1, expectedLength: 1},
    {days: 0, expectedLength: 1},
    {days: undefined, expectedLength: 1},
    {days: -10, expectedLength: 1},
  ])(
    'should return the correct amount of days based on the number provided ($days), with a minimum of 1',
    ({days, expectedLength}) => {
      expect(getCalendarDays(days)).toHaveLength(expectedLength)
    },
  )
  it.each([10, 100, 1])(
    'should return the days from today until %i days in the future',
    days => {
      const now = toZonedDateTime()
      const lastDayDifference = diffDays(
        now,
        addDateTime(getCalendarDays(days)[days - 1], 1, 'day'),
        'trunc',
      ) // in order to include today in count

      expect(lastDayDifference).toBe(days)
    },
  )
  it('should return an array of Temporal.ZonedDateTime days', () => {
    getCalendarDays(10).forEach(day => {
      expect(day).not.toBeNull()
      expect(day.day).not.toBeNaN()
    })
  })
})
