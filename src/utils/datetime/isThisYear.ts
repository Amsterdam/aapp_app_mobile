import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToCalendarDate} from '@/utils/datetime/tryToCalendarDate'
import {type CalendarDateInput} from '@/utils/datetime/types'

export const isThisYear = (
  date: CalendarDateInput | null | undefined,
): boolean => {
  if (date === undefined) {
    return true
  }

  if (date === null) {
    return false
  }

  const calendarDate = tryToCalendarDate(date)

  return calendarDate?.year === toZonedDateTime().year
}
