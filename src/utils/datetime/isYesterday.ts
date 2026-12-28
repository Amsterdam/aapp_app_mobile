import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToCalendarDate} from '@/utils/datetime/tryToCalendarDate'
import {type CalendarDateInput} from '@/utils/datetime/types'

/**
 * Whether the given date is yesterday,
 * calculated from today or a given base date.
 */
export const isYesterday = (
  date: CalendarDateInput | null | undefined,
  baseDate: Temporal.ZonedDateTime = toZonedDateTime(),
) => {
  const calendarDate = tryToCalendarDate(date)

  return (
    calendarDate?.equals(
      baseDate.withTimeZone(DEFAULT_TIMEZONE).toPlainDate().subtract({days: 1}),
    ) ?? false
  )
}
