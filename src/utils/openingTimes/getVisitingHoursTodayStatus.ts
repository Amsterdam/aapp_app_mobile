import type {ExceptionDate, VisitingHour} from '@/types/openingTimes'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withTimeFields} from '@/utils/datetime/withTimeFields'

type OpeningAndClosing = {
  closing: {hours: number; minutes: number}
  opening: {hours: number; minutes: number}
}

type ExceptionOpeningResult = OpeningAndClosing | 'closed-all-day' | null

const getTodayExceptionOpeningAndClosing = (
  exceptions: ExceptionDate[],
  now = toZonedDateTime(),
): ExceptionOpeningResult => {
  const todayStr = formatTemporal(now, 'YYYY-MM-DD')
  const exception = exceptions.find(e => e.date === todayStr)

  if (exception) {
    if (exception.opening && exception.closing) {
      return {opening: exception.opening, closing: exception.closing}
    }

    if (!exception.opening && !exception.closing) {
      return 'closed-all-day'
    }
  }

  return null
}

const getTodayRegularOpeningAndClosing = (
  visitingHours: VisitingHour[],
  now = toZonedDateTime(),
): OpeningAndClosing | null => {
  const today = now.dayOfWeek % 7
  const regular = visitingHours.find(h => h.dayOfWeek % 7 === today)

  if (regular) {
    return {opening: regular.opening, closing: regular.closing}
  }

  return null
}

export const getVisitingHoursTodayStatus = (
  visitingHours: VisitingHour[],
  exceptions: ExceptionDate[],
  nowArg?: Temporal.ZonedDateTime,
): {
  closingTime?: string
  status: 'open-exception' | 'closed' | 'open-regular'
} => {
  const now = nowArg ?? toZonedDateTime()
  // 1. Check exception for today
  const exceptionResult = getTodayExceptionOpeningAndClosing(exceptions, now)

  if (exceptionResult === 'closed-all-day') {
    return {status: 'closed'}
  }

  // Helper to check if now is within opening/closing and return status
  const getOpenStatus = (
    opening: {hours: number; minutes: number},
    closing: {hours: number; minutes: number},
    openType: 'open-exception' | 'open-regular',
  ) => {
    const openTime = withTimeFields(now, {
      hours: opening.hours,
      minutes: opening.minutes,
      seconds: 0,
    })
    const closeTime = withTimeFields(now, {
      hours: closing.hours,
      minutes: closing.minutes,
      seconds: 0,
    })

    if (
      compareDateTime(now, openTime) > 0 &&
      compareDateTime(now, closeTime) < 0
    ) {
      return {status: openType, closingTime: formatTemporal(closeTime, 'HH.mm')}
    }

    return null
  }

  if (exceptionResult) {
    const {opening, closing} = exceptionResult

    return (
      getOpenStatus(opening, closing, 'open-exception') || {status: 'closed'}
    )
  }

  // 2. Check regular hours for today
  const regular = getTodayRegularOpeningAndClosing(visitingHours, now)

  if (regular) {
    return (
      getOpenStatus(regular.opening, regular.closing, 'open-regular') || {
        status: 'closed',
      }
    )
  }

  // 3. Otherwise closed
  return {status: 'closed'}
}
