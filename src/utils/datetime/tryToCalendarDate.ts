import {devError} from '@/processes/development'
import {toCalendarDate} from '@/utils/datetime/toCalendarDate'
import type {CalendarDateInput} from '@/utils/datetime/types'

export const tryToCalendarDate = (
  value: CalendarDateInput | null | undefined,
): Temporal.PlainDate | null => {
  if (value === null || value === undefined || value === '') {
    return null
  }

  try {
    return toCalendarDate(value)
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error
    }

    devError(error)

    return null
  }
}
