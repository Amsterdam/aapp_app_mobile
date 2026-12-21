import {devError} from '@/processes/development'
import {formatTimeToDisplay} from '@/utils/datetime/formatTimeToDisplay'
import {isTomorrow} from '@/utils/datetime/isTomorrow'
import {isYesterday} from '@/utils/datetime/isYesterday'
import {toCalendarDate} from '@/utils/datetime/toCalendarDate'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToCalendarDate} from '@/utils/datetime/tryToCalendarDate'
import {tryToZonedDateTime} from '@/utils/datetime/tryToZonedDateTime'

jest.mock('@/processes/development', () => ({devError: jest.fn()}))

describe('Explicit Temporal parsing', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
  })

  it('parses zero as the Unix epoch timestamp', () => {
    expect(toZonedDateTime(0)).toHaveProperty('epochMilliseconds', 0)
    expect(tryToZonedDateTime(0)).toHaveProperty('epochMilliseconds', 0)
  })

  it('returns null for an empty string', () => {
    expect(tryToCalendarDate('')).toBeNull()
    expect(tryToZonedDateTime('')).toBeNull()
  })

  it('returns Temporal values unchanged', () => {
    const plainDate = Temporal.PlainDate.from('2026-06-15')
    const plainTime = Temporal.PlainTime.from('13:45')
    const plainDateTime = Temporal.PlainDateTime.from('2026-06-15T13:45')
    const zonedDateTime = Temporal.ZonedDateTime.from(
      '2026-06-15T13:45+02:00[Europe/Amsterdam]',
    )

    expect(toCalendarDate(plainDate)).toBe(plainDate)
    expect(formatTimeToDisplay(plainTime)).toBe('13.45')
    expect(
      toZonedDateTime(plainDateTime).toPlainDateTime().equals(plainDateTime),
    ).toBe(true)
    expect(toZonedDateTime(zonedDateTime)).toBe(zonedDateTime)
  })

  it('extracts the Amsterdam calendar date from a timestamp with a zone annotation', () => {
    expect(
      toCalendarDate('2026-12-31T23:30:00-05:00[America/New_York]').toString(),
    ).toBe('2027-01-01')
  })

  it('keeps calendar-only parsing independent of nonexistent clock times', () => {
    const input = '2027-03-28T02:30:00'

    expect(toCalendarDate(input).toString()).toBe('2027-03-28')
    expect(() => toZonedDateTime(input)).toThrow(RangeError)
  })

  it('uses the Amsterdam calendar day of a foreign-zone comparison base', () => {
    const baseDate = Temporal.ZonedDateTime.from(
      '2026-06-01T23:30:00-04:00[America/New_York]',
    )

    expect(isTomorrow('2026-06-03', baseDate)).toBe(true)
    expect(isYesterday('2026-06-01', baseDate)).toBe(true)
  })

  it('logs malformed optional inputs instead of treating them as missing', () => {
    expect(tryToCalendarDate('invalid-date')).toBeNull()
    expect(tryToZonedDateTime('invalid-date')).toBeNull()
    expect(devError).toHaveBeenCalledTimes(2)
    expect(devError).toHaveBeenCalledWith(expect.any(RangeError))
  })

  it('does not swallow unexpected parsing errors', () => {
    const calendarError = new TypeError('Unexpected calendar parsing failure')
    const timestampError = new TypeError('Unexpected timestamp parsing failure')

    jest.spyOn(Temporal.PlainDate, 'from').mockImplementationOnce(() => {
      throw calendarError
    })
    jest.spyOn(Temporal.PlainDateTime, 'from').mockImplementationOnce(() => {
      throw timestampError
    })

    expect(() => tryToCalendarDate('2027-01-12')).toThrow(calendarError)
    expect(() => tryToZonedDateTime('2027-01-12T15:00:00')).toThrow(
      timestampError,
    )
    expect(devError).not.toHaveBeenCalled()
  })
})
