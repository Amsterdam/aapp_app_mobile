import {CityOffice} from '@/modules/contact/types'
import {dayjs} from '@/utils/datetime/dayjs'

export const getUpcomingExceptionDescriptions = (
  visitingHoursExceptions: CityOffice['visitingHours']['exceptions'],
) => {
  const today = dayjs().startOf('day')
  const in30Days = today.add(30, 'day')

  return (visitingHoursExceptions || [])
    .filter(e => {
      const d = dayjs(e.date)

      return (
        d.isSame(today, 'day') ||
        (d.isAfter(today) &&
          (d.isBefore(in30Days) || d.isSame(in30Days, 'day')))
      )
    })
    .sort((a, b) => dayjs(a.date).diff(dayjs(b.date)))
    .map(e => e.description || '')
}
