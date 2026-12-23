import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {isTomorrow} from '@/utils/datetime/isTomorrow'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

/**
 * Returns the name of a given day,
 * or the localized string for 'tomorrow'.
 */
export const formatDayName = (
  date: Temporal.ZonedDateTime,
  baseDate: Temporal.ZonedDateTime = toZonedDateTime(),
) => (isTomorrow(date, baseDate) ? 'morgen' : formatTemporal(date, 'dddd'))
