import {cutAmountOfCharsFromString} from '@/utils/cutAmountOfCharsFromString'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatDate} from '@/utils/datetime/formatDate'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {isThisYear} from '@/utils/datetime/isThisYear'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import type {DateTime} from '@/utils/datetime/types'

export const formatDateTimeToDisplay = (
  date: DateTime,
  showTodayAsDate = true,
  serverTimeDate?: Temporal.ZonedDateTime,
) => {
  if (!date) {
    return ''
  }

  const dateTime = toZonedDateTime(date)
  const dateToDisplay = formatDate(date)

  const time = `${formatTemporal(dateTime, 'HH.mm')} uur`

  if (
    !showTodayAsDate &&
    compareDateTime(dateTime, serverTimeDate, 'day') === 0
  ) {
    return `Vandaag, ${time}`
  }

  return `${
    isThisYear(date)
      ? cutAmountOfCharsFromString({
          text: dateToDisplay,
          amount: 5,
          position: 'end',
        })
      : dateToDisplay
  }, ${time}`
}
