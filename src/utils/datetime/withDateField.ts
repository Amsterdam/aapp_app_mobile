import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'

export const withDateField = (
  value: Temporal.ZonedDateTime,
  field:
    | 'day'
    | 'date'
    | 'month'
    | 'year'
    | 'hour'
    | 'minute'
    | 'second'
    | 'millisecond',
  amount: number,
): Temporal.ZonedDateTime => {
  switch (field) {
    case 'day':
      return value.add({days: amount - (value.dayOfWeek % 7)})
    case 'month':
      return value.with({month: 1}).add({months: amount})
    case 'date':
      return value.with({day: 1}).add({days: amount - 1})
    case 'year':
      return value.with({year: amount})
    case 'hour':
      return value
        .toPlainDateTime()
        .with({hour: 0})
        .add({hours: amount})
        .toZonedDateTime(DEFAULT_TIMEZONE, {disambiguation: 'reject'})
    case 'minute':
      return value
        .toPlainDateTime()
        .with({minute: 0})
        .add({minutes: amount})
        .toZonedDateTime(DEFAULT_TIMEZONE, {disambiguation: 'reject'})
    case 'second':
      return value
        .toPlainDateTime()
        .with({second: 0})
        .add({seconds: amount})
        .toZonedDateTime(DEFAULT_TIMEZONE, {disambiguation: 'reject'})
    case 'millisecond':
      return value
        .toPlainDateTime()
        .with({millisecond: 0})
        .add({milliseconds: amount})
        .toZonedDateTime(DEFAULT_TIMEZONE, {disambiguation: 'reject'})
    default:
      throw new RangeError(`Unsupported date field: ${String(field)}`)
  }
}
