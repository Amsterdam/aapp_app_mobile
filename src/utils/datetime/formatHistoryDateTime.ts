import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {diffDays, startOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {weekDays} from '@/utils/datetime/weekDays'

export const formatHistoryDateTime = (
  date: string | number | Temporal.ZonedDateTime,
) => {
  if (!date) {
    return ''
  }

  const moment = toZonedDateTime(date)
  const today = toZonedDateTime()
  const dayDifference = diffDays(startOfDay(today), startOfDay(moment), 'trunc')
  const isToday = dayDifference === 0
  const isYesterday = dayDifference === -1
  const isLastSixDays = dayDifference > -7 && dayDifference < -1

  if (isToday) {
    return `${formatTemporal(moment, 'HH.mm')} uur`
  } else if (isYesterday) {
    return 'gisteren'
  } else if (isLastSixDays) {
    return weekDays[moment.dayOfWeek % 7]
  } else {
    return formatTemporal(moment, 'D MMMM')
  }
}
