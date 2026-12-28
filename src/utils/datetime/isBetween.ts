import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const isBetween = (
  date: string | Temporal.ZonedDateTime,
  start: string | Temporal.ZonedDateTime,
  end: string | Temporal.ZonedDateTime,
): boolean => {
  const testDatetime = toZonedDateTime(date)
  const startDatetime = toZonedDateTime(start)
  const endDatetime = toZonedDateTime(end)

  return (
    compareDateTime(testDatetime, startDatetime) > 0 &&
    compareDateTime(testDatetime, endDatetime) < 0
  )
}
