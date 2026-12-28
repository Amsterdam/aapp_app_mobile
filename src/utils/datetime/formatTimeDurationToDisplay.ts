import {devError} from '@/processes/development'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {
  formatTimeRangeToDisplay,
  Options,
} from '@/utils/datetime/formatTimeRangeToDisplay'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {type DateUnit} from '@/utils/datetime/types'

export const formatTimeDurationToDisplay = (
  value: number,
  unit: DateUnit,
  options?: Options,
) => {
  const now = toZonedDateTime()

  const isInvalid =
    Number.isNaN(Number(value)) || !Number.isFinite(Number(value))
  const valueGuard = isInvalid ? 0 : value

  if (isInvalid) {
    devError(
      `[formatTimeDurationToDisplay] The value ${value} is not a valid number.`,
    )
  }

  return formatTimeRangeToDisplay(
    now,
    addDateTime(now, valueGuard, unit),
    options,
  )
}
