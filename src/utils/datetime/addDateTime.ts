import {normalizeUnit} from '@/utils/datetime/normalizeUnit'
import type {DateUnit} from '@/utils/datetime/types'

export const addDateTime = (
  value: Temporal.ZonedDateTime,
  /**
   * The amount to add to the date-time value.
   * Can be positive to add time or negative to subtract time.
   */
  amount: number,
  unit: DateUnit,
): Temporal.ZonedDateTime => {
  switch (normalizeUnit(unit)) {
    case 'year':
      return value.add({years: Math.trunc(amount)})
    case 'month':
      return value.add({months: Math.trunc(amount)})
    case 'week':
      return value.add({days: Math.round(amount * 7)})
    case 'day':
      return value.add({days: Math.round(amount)})
    case 'hour':
      return value.add({milliseconds: Math.round(amount * 3600000)})
    case 'minute':
      return value.add({milliseconds: Math.round(amount * 60000)})
    case 'second':
      return value.add({milliseconds: Math.round(amount * 1000)})
    case 'millisecond':
      return value.add({milliseconds: Math.trunc(amount)})
    default:
      throw new RangeError(`Unsupported date unit: ${unit}`)
  }
}
