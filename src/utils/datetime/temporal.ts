export type {
  CalendarDateInput,
  DateTimeInput,
  DateUnit,
} from '@/utils/datetime/types'

export {
  diffMinutes,
  diffDays,
  diffHours,
  diffMilliseconds,
  diffMonths,
  diffSeconds,
  diffWeeks,
  diffYears,
  endOfDay,
  endOfHour,
  endOfMillisecond,
  endOfMinute,
  endOfMonth,
  endOfSecond,
  endOfWeek,
  endOfYear,
  startOfDay,
  startOfHour,
  startOfMillisecond,
  startOfMinute,
  startOfMonth,
  startOfSecond,
  startOfWeek,
  startOfYear,
} from 'temporal-utils'

export const DEFAULT_TIMEZONE = 'Europe/Amsterdam'
