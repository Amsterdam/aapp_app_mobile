import {addDateTime} from '@/utils/datetime/addDateTime'
import {
  formatTimeRangeToDisplay,
  Options,
} from '@/utils/datetime/formatTimeRangeToDisplay'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const formatSecondsTimeRangeToDisplay = (
  seconds?: number,
  options?: Options,
) => {
  const now = toZonedDateTime()

  return formatTimeRangeToDisplay(
    now,
    addDateTime(now, seconds ?? 0, 'second'),
    options,
  )
}
