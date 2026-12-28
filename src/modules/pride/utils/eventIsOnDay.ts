import type {PrideEvent} from '@/modules/pride/types'
import {devError} from '@/processes/development'
import {isBetween} from '@/utils/datetime/isBetween'
import {endOfDay, startOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToCalendarDate} from '@/utils/datetime/tryToCalendarDate'

export const eventIsOnDay = (
  day: Temporal.ZonedDateTime | null | undefined,
  event: PrideEvent,
) => {
  if (day === null || !event.date_start) {
    devError('A Pride event requires a start date and a calendar day.', event)

    return false
  }

  const startDate = tryToCalendarDate(event.date_start)
  const endDate = tryToCalendarDate(event.date_end ?? event.date_start)

  if (!startDate || !endDate) return false

  return isBetween(
    toZonedDateTime(day),
    startOfDay(toZonedDateTime(startDate)),
    endOfDay(toZonedDateTime(endDate)),
  )
}
