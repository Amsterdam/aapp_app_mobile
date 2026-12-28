import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToCalendarDate} from '@/utils/datetime/tryToCalendarDate'
import {type CalendarDateInput} from '@/utils/datetime/types'

export const isToday = (
  date: CalendarDateInput | null | undefined,
): boolean => {
  if (date === undefined) {
    return true
  }

  if (date === null) {
    return false
  }

  const calendarDate = tryToCalendarDate(date)

  if (!calendarDate) {
    return false
  }

  const today = toZonedDateTime().toPlainDate()

  return calendarDate.equals(today)
}
