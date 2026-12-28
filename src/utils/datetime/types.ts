export type DateType =
  | string
  | number
  | Temporal.ZonedDateTime
  | Temporal.PlainDate

export type DateTime =
  | string
  | number
  | Temporal.ZonedDateTime
  | Temporal.PlainDateTime

export type Time =
  | string
  | number
  | Temporal.ZonedDateTime
  | Temporal.PlainDateTime
  | Temporal.PlainTime

export type DateTimeInput =
  | string
  | number
  | Date
  | Temporal.Instant
  | Temporal.ZonedDateTime
  | Temporal.PlainDate
  | Temporal.PlainDateTime
  | Temporal.PlainTime
  | null
  | undefined

export type CalendarDateInput =
  | string
  | number
  | Temporal.ZonedDateTime
  | Temporal.PlainDate
  | Temporal.PlainDateTime

export type DateUnit =
  | 'millisecond'
  | 'milliseconds'
  | 'second'
  | 'seconds'
  | 'minute'
  | 'minutes'
  | 'hour'
  | 'hours'
  | 'day'
  | 'days'
  | 'week'
  | 'weeks'
  | 'month'
  | 'months'
  | 'year'
  | 'years'
