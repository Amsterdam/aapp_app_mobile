import {withDateField} from '@/utils/datetime/withDateField'

export const withTimeFields = (
  date: Temporal.ZonedDateTime,
  {hours, minutes, seconds}: {hours: number; minutes: number; seconds: number},
): Temporal.ZonedDateTime =>
  withDateField(
    withDateField(withDateField(date, 'hour', hours), 'minute', minutes),
    'second',
    seconds,
  )
