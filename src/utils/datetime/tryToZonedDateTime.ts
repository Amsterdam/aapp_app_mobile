import {devError} from '@/processes/development'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import type {DateTimeInput} from '@/utils/datetime/types'

export const tryToZonedDateTime = (
  value: DateTimeInput,
): Temporal.ZonedDateTime | null => {
  if (value === null || value === undefined || value === '') {
    return null
  }

  try {
    return toZonedDateTime(value)
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error
    }

    devError(error)

    return null
  }
}
