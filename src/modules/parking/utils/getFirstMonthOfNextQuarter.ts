import {startOfMonth} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withDateField} from '@/utils/datetime/withDateField'

export const getFirstMonthOfNextQuarter = () => {
  const now = toZonedDateTime()
  const month = now.month - 1

  if (month < 3) {
    return startOfMonth(withDateField(toZonedDateTime(), 'month', 3))
  }

  if (month < 6) {
    return startOfMonth(withDateField(toZonedDateTime(), 'month', 6))
  }

  if (month < 9) {
    return startOfMonth(withDateField(toZonedDateTime(), 'month', 9))
  }

  return startOfMonth(withDateField(toZonedDateTime(), 'month', 12))
}
