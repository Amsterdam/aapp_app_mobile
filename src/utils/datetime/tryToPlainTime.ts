import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import type {Time} from '@/utils/datetime/types'

export const tryToPlainTime = (date: Time): Temporal.PlainTime => {
  if (typeof date === 'string') {
    return date.endsWith(']') || /(Z|[+-]\d{2}:\d{2})$/i.test(date)
      ? toZonedDateTime(date).toPlainTime()
      : Temporal.PlainTime.from(
          /^24:00(?::00(?:\.0+)?)?$/.test(date)
            ? date.replace(/^24/, '00')
            : date,
        )
  }

  if (date instanceof Temporal.PlainTime) {
    return date
  }

  if (date instanceof Temporal.PlainDateTime) {
    return date.toPlainTime()
  }

  return toZonedDateTime(date).toPlainTime()
}
