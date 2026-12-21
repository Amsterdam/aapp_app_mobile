import {cutAmountOfCharsFromString} from '@/utils/cutAmountOfCharsFromString'
import {formatDate} from '@/utils/datetime/formatDate'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {isThisYear} from '@/utils/datetime/isThisYear'
import {isToday} from '@/utils/datetime/isToday'
import {isYesterday} from '@/utils/datetime/isYesterday'
import type {DateTime, DateType} from '@/utils/datetime/types'
import {capitalizeString} from '@/utils/transform/capitalizeString'

export const formatDateToDisplay = (
  date: DateTime | DateType,
  {todayAsDate = true, yesterdayAsDate = true, showDayOfWeek = false} = {},
) => {
  const dateToDisplay = formatDate(date)

  if (!todayAsDate && isToday(date)) {
    return 'Vandaag'
  }

  if (!yesterdayAsDate && isYesterday(date)) {
    return 'Gisteren'
  }

  const dayMonthYear = isThisYear(date)
    ? cutAmountOfCharsFromString({
        text: dateToDisplay,
        amount: 5,
        position: 'end',
      })
    : dateToDisplay

  if (showDayOfWeek) {
    const dayOfWeek = capitalizeString(formatTemporal(date, 'dddd'))

    return `${dayOfWeek}, ${dayMonthYear}`
  }

  return dayMonthYear
}
