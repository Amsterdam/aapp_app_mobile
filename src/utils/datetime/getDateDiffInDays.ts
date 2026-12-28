import {diffDays} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToZonedDateTime} from '@/utils/datetime/tryToZonedDateTime'

export const getDateDiffInDays = (date: string) => {
  const dateTime = tryToZonedDateTime(date)

  return dateTime ? diffDays(dateTime, toZonedDateTime(), 'trunc') : Number.NaN
}
