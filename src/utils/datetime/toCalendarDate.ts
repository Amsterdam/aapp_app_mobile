import {normalizeDateString} from '@/utils/datetime/normalizeDateString'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import type {CalendarDateInput} from '@/utils/datetime/types'

export const toCalendarDate = (
  value: CalendarDateInput,
): Temporal.PlainDate => {
  if (value instanceof Temporal.PlainDate) {
    return value
  }

  if (value instanceof Temporal.PlainDateTime) {
    return value.toPlainDate()
  }

  if (
    typeof value === 'string' &&
    !value.endsWith(']') &&
    !/(Z|[+-]\d{2}:\d{2})$/i.test(value)
  ) {
    return Temporal.PlainDate.from(normalizeDateString(value))
  }

  return toZonedDateTime(value).toPlainDate()
}
