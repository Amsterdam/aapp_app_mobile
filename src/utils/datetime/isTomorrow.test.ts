import {isTomorrow} from '@/utils/datetime/isTomorrow'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('isTomorrow', () => {
  afterEach(() => {
    jest.useRealTimers()
  })
  it('returns true when a string date is tomorrow relative to the base date', () => {
    const baseDate = toZonedDateTime('2026-06-01T10:30:00.000Z')

    expect(isTomorrow('2026-06-02T01:15:00.000Z', baseDate)).toBe(true)
  })
  it('returns true when a Temporal.ZonedDateTime date is tomorrow relative to the base date', () => {
    const baseDate = toZonedDateTime('2026-06-01T23:59:00.000+02:00')

    expect(
      isTomorrow(toZonedDateTime('2026-06-02T01:01:00.000Z'), baseDate),
    ).toBe(true)
  })
  it.each([
    ['the same calendar day as the base date', '2026-06-01T23:59:59.000+02:00'],
    ['more than one day after the base date', '2026-06-03T08:00:00.000Z'],
  ])('returns false when the date is %s', (_, date) => {
    const baseDate = toZonedDateTime('2026-06-01T08:00:00.000Z')

    expect(isTomorrow(date, baseDate)).toBe(false)
  })
  it('returns false for an invalid string date', () => {
    const baseDate = toZonedDateTime('2026-06-01T08:00:00.000Z')

    expect(isTomorrow('invalid-date', baseDate)).toBe(false)
  })
  it('returns false when date is null', () => {
    const baseDate = toZonedDateTime('2026-06-01T08:00:00.000Z')

    expect(isTomorrow(null, baseDate)).toBe(false)
  })
  it('returns false when both dates are undefined', () => {
    expect(isTomorrow(undefined as unknown as string, undefined)).toBe(false)
  })
  it('uses the current date when baseDate is omitted', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-01T12:00:00.000Z'))
    expect(isTomorrow('2026-06-02T09:00:00.000Z')).toBe(true)
  })
  it('uses the current date when baseDate is undefined', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-01T12:00:00.000Z'))
    expect(isTomorrow('2026-06-02T09:00:00.000Z', undefined)).toBe(true)
  })
  it('throws when baseDate is null', () => {
    expect(() =>
      isTomorrow('2026-06-02T09:00:00.000Z', null as unknown as never),
    ).toThrow(TypeError)
  })
})
