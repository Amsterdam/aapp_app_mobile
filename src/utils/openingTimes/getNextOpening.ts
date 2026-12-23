import type {ExceptionDate, VisitingHour} from '@/types/openingTimes'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {diffDays, diffMilliseconds, startOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withTimeFields} from '@/utils/datetime/withTimeFields'

// Helper to check if an opening time should be returned
const checkAndReturnOpening = (
  check: Temporal.ZonedDateTime,
  now: Temporal.ZonedDateTime,
  opening: {hours: number; minutes: number} | undefined,
): {dayLabel: string; timeLabel: string} | null => {
  if (!opening) {
    return null
  }

  const openingTime = withTimeFields(check, {
    hours: opening.hours,
    minutes: opening.minutes,
    seconds: 0,
  })

  if (
    diffMilliseconds(now, check, 'trunc') === 0 &&
    compareDateTime(openingTime, now) <= 0
  ) {
    // If today, only return if opening is after now
    // Otherwise, skip to next day
    return null
  }

  return makeOpeningResult(check, now, openingTime)
}

// Helper to get the day label (vandaag, morgen, or weekday)
const getDayLabel = (
  day: Temporal.ZonedDateTime,
  now: Temporal.ZonedDateTime,
): string => {
  const diff = diffDays(startOfDay(now), startOfDay(day), 'trunc')

  if (diff < 0) {
    return ''
  }

  if (diff === 0) {
    return 'vandaag'
  }

  if (diff === 1) {
    return 'morgen'
  }

  if (diff > 6) {
    return formatTemporal(day, 'D MMMM')
  }

  return formatTemporal(day, 'dddd')
}

// Helper to create the opening result object
const makeOpeningResult = (
  day: Temporal.ZonedDateTime,
  now: Temporal.ZonedDateTime,
  openingTime: Temporal.ZonedDateTime,
): {dayLabel: string; timeLabel: string} => ({
  dayLabel: getDayLabel(day, now),
  timeLabel: formatTemporal(openingTime, 'HH.mm'),
})

export const getNextOpening = (
  visitingHours: VisitingHour[],
  exceptions: ExceptionDate[],
  now: Temporal.ZonedDateTime = toZonedDateTime(),
  // eslint-disable-next-line sonarjs/cognitive-complexity
): {dayLabel: string; timeLabel: string} | null => {
  // Check today and the next 7 days
  for (let i = 0; i <= 7; i++) {
    const check = addDateTime(now, i, 'day')
    const dateStr = formatTemporal(check, 'YYYY-MM-DD')
    // 1. Check exception for that day
    const exception = exceptions.find(e => e.date === dateStr)

    if (exception) {
      if (exception.opening && exception.closing) {
        const result = checkAndReturnOpening(check, now, exception.opening)

        if (result) {
          return result
        }
      }

      // If both opening and closing are missing/null, closed all day, skip to next day
      if (!exception.opening && !exception.closing) {
        continue
      }
      // If only one is missing, treat as closed all day for safety

      continue
    }

    // 2. Check regular hours, but only if no closed-all-day exception
    const regular = visitingHours.find(
      h => h.dayOfWeek % 7 === check.dayOfWeek % 7,
    )

    if (regular) {
      const result = checkAndReturnOpening(check, now, regular.opening)

      if (result) {
        return result
      }
    }
  }

  return null
}
