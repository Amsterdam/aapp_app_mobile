import {addDateTime} from '@/utils/datetime/addDateTime'
import {isBeforeNow} from '@/utils/datetime/isBeforeNow'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const now = '2026-07-06T12:00:00+02:00'

describe('isBeforeNow', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date(now))
  })
  afterEach(() => {
    jest.useRealTimers()
  })
  it('returns true when a date is before now', () => {
    const oneMilliSecondBefore = addDateTime(
      toZonedDateTime(now),
      -1,
      'millisecond',
    )
    const oneSecondBefore = addDateTime(toZonedDateTime(now), -1, 'seconds')
    const oneMinteBefore = addDateTime(toZonedDateTime(now), -1, 'minute')
    const yesterday = addDateTime(toZonedDateTime(now), -1, 'day')
    const lastYear = addDateTime(toZonedDateTime(now), -1, 'year')

    expect(isBeforeNow(oneMilliSecondBefore)).toBe(true)
    expect(isBeforeNow(oneSecondBefore)).toBe(true)
    expect(isBeforeNow(oneMinteBefore)).toBe(true)
    expect(isBeforeNow(yesterday)).toBe(true)
    expect(isBeforeNow(lastYear)).toBe(true)
    expect(isBeforeNow('2026-07-05T12:00:00+02:00')).toBe(true)
    expect(isBeforeNow('2020-07-06T12:00:00+02:00')).toBe(true)
  })
  it('returns false for now', () => {
    expect(isBeforeNow(now)).toBe(false)
  })
  it('returns false for invalid dates', () => {
    expect(isBeforeNow(undefined as unknown as string)).toBe(false)
    expect(isBeforeNow(null)).toBe(false)
    expect(isBeforeNow('undefined')).toBe(false)
  })
  it('returns false for future dates', () => {
    const oneMilliSecondAfter = addDateTime(
      toZonedDateTime(now),
      1,
      'millisecond',
    )
    const oneSecondAfter = addDateTime(toZonedDateTime(now), 1, 'seconds')
    const oneMinteAfter = addDateTime(toZonedDateTime(now), 1, 'minute')
    const tomorrow = addDateTime(toZonedDateTime(now), 1, 'day')
    const nextYear = addDateTime(toZonedDateTime(now), 1, 'year')

    expect(isBeforeNow(oneMilliSecondAfter)).toBe(false)
    expect(isBeforeNow(oneSecondAfter)).toBe(false)
    expect(isBeforeNow(oneMinteAfter)).toBe(false)
    expect(isBeforeNow(tomorrow)).toBe(false)
    expect(isBeforeNow(nextYear)).toBe(false)
    expect(isBeforeNow('2026-07-07T12:00:00+02:00')).toBe(false)
    expect(isBeforeNow('2027-07-06T12:00:00+02:00')).toBe(false)
  })
})
