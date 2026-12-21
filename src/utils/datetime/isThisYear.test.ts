import {isThisYear} from '@/utils/datetime/isThisYear'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const currentYear = new Date().getFullYear()

describe('isThisYear', () => {
  it.each([
    ['a string date', `${currentYear}-01-01`],
    ['a timestamp', Date.parse(`${currentYear}-06-15T12:00:00.000Z`)],
    [
      'a Temporal.ZonedDateTime date',
      toZonedDateTime(`${currentYear}-06-15T12:00:00.000Z`),
    ],
    ['a Temporal.PlainDate', Temporal.PlainDate.from(`${currentYear}-06-15`)],
    [
      'a Temporal.PlainDateTime',
      Temporal.PlainDateTime.from(`${currentYear}-06-15T12:00:00`),
    ],
    [
      'a Temporal.ZonedDateTime',
      Temporal.ZonedDateTime.from(
        `${currentYear}-06-15T12:00:00+02:00[Europe/Amsterdam]`,
      ),
    ],
  ])('returns true for %s in the current year', (_, date) => {
    expect(isThisYear(date)).toBe(true)
  })
  it.each([
    [
      'the last day of the previous year',
      `${currentYear - 1}-12-31T12:00:00.000Z`,
    ],
    [
      'the first day of the next year',
      `${currentYear + 1}-01-01T12:00:00.000Z`,
    ],
  ])('returns false for %s', (_, date) => {
    expect(isThisYear(date)).toBe(false)
  })
  it('returns false for an invalid date', () => {
    expect(isThisYear('invalid-date')).toBe(false)
  })
  it('returns false when the date is null', () => {
    expect(isThisYear(null)).toBe(false)
  })
  it('uses the current date when the date is undefined', () => {
    expect(isThisYear(undefined)).toBe(true)
  })
})
