import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToZonedDateTime} from '@/utils/datetime/tryToZonedDateTime'

export const isBeforeNow = (date: string | Temporal.ZonedDateTime | null) => {
  if (!date) return false

  const now = toZonedDateTime()
  const dateTime = tryToZonedDateTime(date)

  if (!dateTime) return false

  return compareDateTime(dateTime, now) < 0
}
