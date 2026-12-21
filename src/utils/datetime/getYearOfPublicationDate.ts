import {tryToCalendarDate} from '@/utils/datetime/tryToCalendarDate'

export const getYearOfPublicationDate = (date: string | number) => {
  if (!date) {
    return ''
  }

  return tryToCalendarDate(date)?.year.toString().padStart(4, '0') ?? ''
}
