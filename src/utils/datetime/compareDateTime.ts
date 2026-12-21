import {startOfUnit} from '@/utils/datetime/startOfUnit'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import type {DateTimeInput, DateUnit} from '@/utils/datetime/types'

export const compareDateTime = (
  value: DateTimeInput,
  other?: DateTimeInput,
  unit?: DateUnit,
): number => {
  const zonedValue = toZonedDateTime(value)
  const compared = toZonedDateTime(other)

  if (!unit) {
    return Temporal.ZonedDateTime.compare(zonedValue, compared)
  }

  return Temporal.ZonedDateTime.compare(
    startOfUnit(zonedValue, unit),
    startOfUnit(compared, unit),
  )
}
