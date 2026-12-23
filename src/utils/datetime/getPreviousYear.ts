import {addDateTime} from '@/utils/datetime/addDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {type DateTimeInput} from '@/utils/datetime/types'

export const getPreviousYear = (date: DateTimeInput) =>
  addDateTime(addDateTime(toZonedDateTime(date), -1, 'year'), 1, 'day')
