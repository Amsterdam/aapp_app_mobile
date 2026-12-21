import type {PrideEvent} from '@/modules/pride/types'
import {eventIsOnDay} from '@/modules/pride/utils/eventIsOnDay'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withDateField} from '@/utils/datetime/withDateField'

export const eventIsThisWeekend = (event: PrideEvent) => {
  const today = withDateField(toZonedDateTime(), 'hour', 5)
  const friday = addDateTime(today, 5 - (today.dayOfWeek % 7 || 7), 'day')
  const saturday = addDateTime(today, 6 - (today.dayOfWeek % 7 || 7), 'day')
  const sunday = addDateTime(today, 7 - (today.dayOfWeek % 7 || 7), 'day')

  return (
    eventIsOnDay(friday, event) ||
    eventIsOnDay(saturday, event) ||
    eventIsOnDay(sunday, event)
  )
}
