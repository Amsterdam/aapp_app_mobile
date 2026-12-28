import {isYesterday} from '@/utils/datetime/isYesterday'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('isYesterday', () => {
  afterEach(() => {
    jest.useRealTimers()
  })
  it('returns true when a string date is yesterday relative to the base date', () => {
    const baseDate = toZonedDateTime('2026-06-02T10:30:00.000Z')

    expect(isYesterday('2026-06-01T01:15:00.000Z', baseDate)).toBe(true)
  })
  it('returns true when a Temporal.ZonedDateTime date is yesterday relative to the base date', () => {
    const baseDate = toZonedDateTime('2026-06-02T12:00:00.000Z')

    expect(
      isYesterday(toZonedDateTime('2026-06-01T12:00:00.000Z'), baseDate),
    ).toBe(true)
  })
  it.each([
    ['the same calendar day as the base date', '2026-06-02T23:59:59.000+02:00'],
    ['two days before the base date', '2026-05-31T08:00:00.000Z'],
    ['after the base date', '2026-06-03T08:00:00.000Z'],
  ])('returns false when the date is %s', (_, date) => {
    const baseDate = toZonedDateTime('2026-06-02T08:00:00.000Z')

    expect(isYesterday(date, baseDate)).toBe(false)
  })
  it('returns false for an invalid string date', () => {
    const baseDate = toZonedDateTime('2026-06-02T08:00:00.000Z')

    expect(isYesterday('invalid-date', baseDate)).toBe(false)
  })
  it('returns false when date is null', () => {
    const baseDate = toZonedDateTime('2026-06-02T08:00:00.000Z')

    expect(isYesterday(null, baseDate)).toBe(false)
  })
  it('returns false when date is undefined and baseDate is also undefined', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-02T12:00:00.000Z'))
    expect(isYesterday(undefined as unknown as string, undefined)).toBe(false)
  })
  it('uses the current date when baseDate is omitted', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-02T12:00:00.000Z'))
    expect(isYesterday('2026-06-01T09:00:00.000Z')).toBe(true)
  })
  it('uses the current date when baseDate is undefined', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-02T12:00:00.000Z'))
    expect(isYesterday('2026-06-01T09:00:00.000Z', undefined)).toBe(true)
  })
  it('returns false when date is undefined and baseDate is provided', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-02T12:00:00.000Z'))
    const baseDate = toZonedDateTime('2026-06-02T08:00:00.000Z')

    expect(isYesterday(undefined as unknown as string, baseDate)).toBe(false)
  })
  it('throws when baseDate is null', () => {
    expect(() =>
      isYesterday('2026-06-01T09:00:00.000Z', null as unknown as never),
    ).toThrow(TypeError)
  })
})
