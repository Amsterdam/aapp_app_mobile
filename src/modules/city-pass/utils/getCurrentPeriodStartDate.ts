import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const getCurrentPeriodStartDate = () => {
  const now = toZonedDateTime()
  const thisYear = now.year

  return compareDateTime(now, toZonedDateTime(`${thisYear}-08-01`)) < 0
    ? toZonedDateTime(`${thisYear - 1}-08-01`)
    : toZonedDateTime(`${thisYear}-08-01`)
}
