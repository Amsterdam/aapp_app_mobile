import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {type DateTimeInput} from '@/utils/datetime/types'

/**
 * Converts string to date
 */
export const formatDateTime = (date: DateTimeInput) => {
  if (!date) {
    return ''
  }

  return formatTemporal(date, 'D MMMM YYYY HH.mm:ss')
}
