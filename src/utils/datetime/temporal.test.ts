import {addDateTime} from '@/utils/datetime/addDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {secondsToNanoseconds} from '@/utils/datetime/secondsToNanoseconds'
import {serializeDateTime} from '@/utils/datetime/serializeDateTime'
import {
  diffDays,
  diffHours,
  endOfDay,
  endOfHour,
  startOfDay,
  startOfWeek,
} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('Amsterdam date-time parsing', () => {
  it.each([
    '-12:00',
    '-11:00',
    '-10:00',
    '-09:00',
    '-08:00',
    '-07:00',
    '-06:00',
    '-05:00',
    '-04:00',
    '-03:00',
    '-02:00',
    '-01:00',
    '+00:00',
    '+01:00',
    '+02:00',
    '+03:00',
    '+04:00',
    '+05:00',
    '+06:00',
    '+07:00',
    '+08:00',
    '+09:00',
    '+10:00',
    '+11:00',
    '+12:00',
    '+13:00',
    '+14:00',
  ])('preserves the incoming instant for offset %s', timezoneOffset => {
    const timestamp = `2026-08-19T12:10:50${timezoneOffset}`
    const parsed = toZonedDateTime(timestamp)

    expect(parsed.toInstant().equals(Temporal.Instant.from(timestamp))).toBe(
      true,
    )
    expect(parsed.timeZoneId).toBe('Europe/Amsterdam')
  })

  it('displays equivalent ISO timestamps at the same Amsterdam clock time', () => {
    const serverTime = '2026-08-19T12:00:00+02:00'
    const otherTimeZoneTime = '2026-08-19T13:00:00+03:00'

    expect(formatTemporal(serverTime)).toBe(serverTime)
    expect(formatTemporal(otherTimeZoneTime)).toBe(serverTime)
    expect(
      toZonedDateTime(serverTime).equals(toZonedDateTime(otherTimeZoneTime)),
    ).toBe(true)

    for (const timestamp of [
      serverTime,
      otherTimeZoneTime,
      '2026-08-19T12:00:00+00:00',
      '2026-08-19T12:00:00+01:00',
      '2026-08-19T12:00:00+10:00',
    ]) {
      expect(toZonedDateTime(timestamp).offset).toBe('+02:00')
    }
  })

  it('preserves UTC instants and milliseconds while displaying Amsterdam time', () => {
    const timestamp = '2026-08-19T12:10:50.402Z'
    const parsed = toZonedDateTime(timestamp)

    expect(formatTemporal(parsed)).toBe('2026-08-19T14:10:50+02:00')
    expect(parsed.toInstant().toString()).toBe(timestamp)
    expect(parsed.offset).toBe('+02:00')
  })

  it('interprets offset-free timestamps in the configured Amsterdam timezone', () => {
    const parsed = toZonedDateTime('2026-08-19 14:10:50')

    expect(formatTemporal(parsed)).toBe('2026-08-19T14:10:50+02:00')
    expect(parsed.offsetNanoseconds / secondsToNanoseconds(60)).toBe(120)
  })

  it('keeps calendar days distinct from elapsed hours across a clock change', () => {
    const start = toZonedDateTime('2027-03-27T15:00:00+01:00')
    const tomorrow = addDateTime(start, 1, 'day')
    const afterTwentyFourHours = addDateTime(start, 24, 'hour')

    expect(serializeDateTime(tomorrow)).toBe('2027-03-28T15:00:00.000+02:00')
    expect(serializeDateTime(afterTwentyFourHours)).toBe(
      '2027-03-28T16:00:00.000+02:00',
    )
    expect(diffHours(start, tomorrow, 'trunc')).toBe(23)
    expect(diffDays(start, tomorrow, 'trunc')).toBe(1)
  })

  it('uses temporal-utils for Amsterdam unit boundaries and DST-aware differences', () => {
    const beforeClockChange = toZonedDateTime('2027-03-27T15:30:00+01:00')
    const afterClockChange = toZonedDateTime('2027-03-28T15:00:00+02:00')

    expect(formatTemporal(startOfWeek(beforeClockChange))).toBe(
      '2027-03-22T00:00:00+01:00',
    )
    expect(formatTemporal(startOfDay(afterClockChange))).toBe(
      '2027-03-28T00:00:00+01:00',
    )
    expect(serializeDateTime(endOfDay(afterClockChange))).toBe(
      '2027-03-28T23:59:59.999+02:00',
    )
    expect(serializeDateTime(endOfHour(afterClockChange))).toBe(
      '2027-03-28T15:59:59.999+02:00',
    )
    expect(diffDays(beforeClockChange, afterClockChange)).toBeCloseTo(22.5 / 23)
    expect(diffDays(beforeClockChange, afterClockChange, 'trunc')).toBe(0)
    expect(diffDays(afterClockChange, beforeClockChange)).toBeCloseTo(
      -22.5 / 23,
    )
  })
})

describe('Amsterdam current time', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each(['2027-03-28', '2027-10-31'])(
    'rejects an unavailable or ambiguous clock input on %s',
    date => {
      jest.setSystemTime(new Date(`${date}T12:00:00Z`))

      expect(() => toZonedDateTime(Temporal.PlainTime.from('02:30'))).toThrow(
        RangeError,
      )
    },
  )

  it('uses Amsterdam for an Amsterdam system timestamp', () => {
    jest.setSystemTime(new Date('2026-12-07T12:00:00+01:00'))

    expect(formatTemporal('2026-08-19 14:10:50')).toBe(
      '2026-08-19T14:10:50+02:00',
    )
    expect(formatTemporal(toZonedDateTime())).toBe('2026-12-07T12:00:00+01:00')
  })

  it('uses Amsterdam for a system timestamp with a foreign offset', () => {
    jest.setSystemTime(new Date('2026-12-07T16:30:00+04:30'))

    expect(formatTemporal('2026-08-19 14:10:50')).toBe(
      '2026-08-19T14:10:50+02:00',
    )
    expect(formatTemporal(toZonedDateTime())).toBe('2026-12-07T13:00:00+01:00')
  })
})
