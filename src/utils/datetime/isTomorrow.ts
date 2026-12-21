import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToCalendarDate} from '@/utils/datetime/tryToCalendarDate'
import {type CalendarDateInput} from '@/utils/datetime/types'

/**
 * Whether the given date is tomorrow,
 * calculated from today or a given base date.
 */
export const isTomorrow = (
  date: CalendarDateInput | null | undefined,
  baseDate: Temporal.ZonedDateTime = toZonedDateTime(),
) => {
  const calendarDate = tryToCalendarDate(date)

  return (
    calendarDate?.equals(
      baseDate.withTimeZone(DEFAULT_TIMEZONE).toPlainDate().add({days: 1}),
    ) ?? false
  )
}
