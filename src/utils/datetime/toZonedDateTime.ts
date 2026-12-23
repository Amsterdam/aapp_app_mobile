import {normalizeDateString} from '@/utils/datetime/normalizeDateString'
import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'
import type {DateTimeInput} from '@/utils/datetime/types'

const getCurrentZonedDateTime = (): Temporal.ZonedDateTime =>
  Temporal.Instant.fromEpochMilliseconds(Date.now()).toZonedDateTimeISO(
    DEFAULT_TIMEZONE,
  )

const toZonedDateTimeFromPlainValue = (
  value: Temporal.PlainDate | Temporal.PlainDateTime | Temporal.PlainTime,
): Temporal.ZonedDateTime => {
  if (value instanceof Temporal.PlainDate) {
    return value.toZonedDateTime(DEFAULT_TIMEZONE)
  }

  if (value instanceof Temporal.PlainTime) {
    return getCurrentZonedDateTime()
      .toPlainDate()
      .toPlainDateTime(value)
      .toZonedDateTime(DEFAULT_TIMEZONE, {disambiguation: 'reject'})
  }

  return value.toZonedDateTime(DEFAULT_TIMEZONE, {disambiguation: 'reject'})
}

const toZonedDateTimeFromValue = (
  value: Exclude<DateTimeInput, string | null | undefined>,
): Temporal.ZonedDateTime => {
  if (value instanceof Temporal.ZonedDateTime) {
    return value.timeZoneId === DEFAULT_TIMEZONE
      ? value
      : value.withTimeZone(DEFAULT_TIMEZONE)
  }

  if (value instanceof Temporal.Instant) {
    return value.toZonedDateTimeISO(DEFAULT_TIMEZONE)
  }

  if (value instanceof Date) {
    return toZonedDateTimeFromValue(value.getTime())
  }

  if (typeof value === 'number') {
    return Temporal.Instant.fromEpochMilliseconds(value).toZonedDateTimeISO(
      DEFAULT_TIMEZONE,
    )
  }

  return toZonedDateTimeFromPlainValue(value)
}

const toZonedDateTimeFromString = (value: string): Temporal.ZonedDateTime => {
  if (value.endsWith(']')) {
    return Temporal.ZonedDateTime.from(value).withTimeZone(DEFAULT_TIMEZONE)
  }

  if (/(Z|[+-]\d{2}:\d{2})$/i.test(value)) {
    return Temporal.Instant.from(value).toZonedDateTimeISO(DEFAULT_TIMEZONE)
  }

  const normalizedValue = normalizeDateString(value)

  return Temporal.PlainDateTime.from(
    normalizedValue.includes('T') || normalizedValue.includes(' ')
      ? normalizedValue
      : `${normalizedValue}T00:00:00`,
  ).toZonedDateTime(DEFAULT_TIMEZONE, {disambiguation: 'reject'})
}

export const toZonedDateTime = (
  value?: DateTimeInput,
): Temporal.ZonedDateTime => {
  if (value === undefined) {
    return getCurrentZonedDateTime()
  }

  if (value === null) {
    throw new RangeError('A date is required.')
  }

  if (typeof value === 'string') {
    return toZonedDateTimeFromString(value)
  }

  return toZonedDateTimeFromValue(value)
}
