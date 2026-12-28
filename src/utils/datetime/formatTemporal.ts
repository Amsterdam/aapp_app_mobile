import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import type {DateTimeInput} from '@/utils/datetime/types'

export const formatTemporal = (
  input: DateTimeInput,
  pattern?: string,
): string => {
  const value = toZonedDateTime(input)

  if (pattern === undefined) {
    return value.toString({timeZoneName: 'never', smallestUnit: 'second'})
  }

  const pad = (number: number) => number.toString().padStart(2, '0')
  const tokens: Record<string, string> = {
    YYYY: value.year.toString().padStart(4, '0'),
    MMMM: value.toLocaleString('nl-NL', {month: 'long'}),
    MMM: value.toLocaleString('nl-NL', {month: 'short'}),
    MM: pad(value.month),
    M: value.month.toString(),
    DD: pad(value.day),
    D: value.day.toString(),
    dddd: value.toLocaleString('nl-NL', {weekday: 'long'}),
    HH: pad(value.hour),
    H: value.hour.toString(),
    mm: pad(value.minute),
    ss: pad(value.second),
  }

  return pattern.replace(
    /YYYY|MMMM|dddd|MMM|MM|DD|HH|mm|ss|M|D|H/g,
    token => tokens[token],
  )
}
