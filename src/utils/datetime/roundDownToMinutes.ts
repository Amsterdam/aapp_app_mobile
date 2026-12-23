import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withDateField} from '@/utils/datetime/withDateField'

export const roundDownToMinutes = (
  date: Temporal.ZonedDateTime = toZonedDateTime(),
): Temporal.ZonedDateTime =>
  withDateField(withDateField(date, 'second', 0), 'millisecond', 0)
