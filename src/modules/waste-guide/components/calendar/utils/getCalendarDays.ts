import {addDateTime} from '@/utils/datetime/addDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const getCalendarDays = (totalDays: number = 1) => {
  const today = toZonedDateTime()

  return Array.from({
    length: Math.max(1, totalDays),
  }).map((_, i) => addDateTime(today, i, 'day'))
}
