import {
  startOfDay,
  startOfHour,
  startOfMillisecond,
  startOfMinute,
  startOfMonth,
  startOfSecond,
  startOfWeek,
  startOfYear,
} from 'temporal-utils'
import {normalizeUnit} from '@/utils/datetime/normalizeUnit'
import type {DateUnit} from '@/utils/datetime/types'

export const startOfUnit = (date: Temporal.ZonedDateTime, unit: DateUnit) => {
  switch (normalizeUnit(unit)) {
    case 'year':
      return startOfYear(date)
    case 'month':
      return startOfMonth(date)
    case 'week':
      return startOfWeek(date)
    case 'day':
      return startOfDay(date)
    case 'hour':
      return startOfHour(date)
    case 'minute':
      return startOfMinute(date)
    case 'second':
      return startOfSecond(date)
    case 'millisecond':
      return startOfMillisecond(date)
    default:
      throw new RangeError(`Unsupported date unit: ${unit}`)
  }
}
