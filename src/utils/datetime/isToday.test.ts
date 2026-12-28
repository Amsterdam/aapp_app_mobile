import {isToday} from '@/utils/datetime/isToday'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('isToday', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-15T12:00:00.000Z'))
  })
  afterEach(() => {
    jest.useRealTimers()
  })
  it.each([
    ['a string date', '2026-06-15T15:00:00.000Z'],
    ['a timestamp', Date.parse('2026-06-15T15:00:00.000Z')],
  ])('returns true for %s on the current day', (_, date) => {
    expect(isToday(date)).toBe(true)
  })
  it('returns true for a Temporal.ZonedDateTime date on the current day', () => {
    expect(isToday(toZonedDateTime('2026-06-15T15:00:00.000Z'))).toBe(true)
  })
  it('returns true for Temporal date values on the current day', () => {
    expect(isToday(Temporal.PlainDate.from('2026-06-15'))).toBe(true)
    expect(isToday(Temporal.PlainDateTime.from('2026-06-15T15:00:00'))).toBe(
      true,
    )
    expect(
      isToday(
        Temporal.ZonedDateTime.from(
          '2026-06-15T15:00:00+02:00[Europe/Amsterdam]',
        ),
      ),
    ).toBe(true)
  })
  it('returns true at the start and end of the current day', () => {
    const startOfToday = Temporal.ZonedDateTime.from(
      '2026-06-15T00:00:00+02:00[Europe/Amsterdam]',
    )
    const endOfToday = Temporal.ZonedDateTime.from(
      '2026-06-15T23:59:59.999+02:00[Europe/Amsterdam]',
    )

    expect(isToday(startOfToday)).toBe(true)
    expect(isToday(endOfToday)).toBe(true)
  })
  it('returns false for the previous and next days', () => {
    const today = Temporal.PlainDate.from('2026-06-15')

    expect(isToday(today.subtract({days: 1}))).toBe(false)
    expect(isToday(today.add({days: 1}))).toBe(false)
  })
  it('returns false for an invalid date', () => {
    expect(isToday('invalid-date')).toBe(false)
  })
  it('returns false when the date is null', () => {
    expect(isToday(null)).toBe(false)
  })
  it('uses the current date when the date is undefined', () => {
    expect(isToday(undefined as unknown as string)).toBe(true)
  })
})
