import {WasteType} from '@/modules/waste-guide/types'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {isToday} from '@/utils/datetime/isToday'
import {isTomorrow} from '@/utils/datetime/isTomorrow'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import type {DateTime} from '@/utils/datetime/types'
import {capitalizeString} from '@/utils/transform/capitalizeString'

const getDateToDisplay = (next_date: DateTime) => {
  const nextDate = toZonedDateTime(next_date)

  if (isToday(nextDate)) {
    return 'Vandaag'
  }

  if (isTomorrow(nextDate)) {
    return 'Morgen'
  }

  return capitalizeString(formatTemporal(nextDate, 'dddd D MMMM'))
}

export const getNextCollectionDate = (fraction: WasteType) =>
  fraction.next_date ? getDateToDisplay(fraction.next_date) : ''
