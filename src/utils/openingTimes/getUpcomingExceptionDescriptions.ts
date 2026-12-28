import {CityOffice} from '@/modules/contact/types'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {diffMilliseconds, startOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const getUpcomingExceptionDescriptions = (
  visitingHoursExceptions: CityOffice['visitingHours']['exceptions'],
) => {
  const today = startOfDay(toZonedDateTime())
  const in30Days = addDateTime(today, 30, 'day')

  return (visitingHoursExceptions || [])
    .filter(e => {
      const d = toZonedDateTime(e.date)

      return (
        compareDateTime(d, today, 'day') === 0 ||
        (compareDateTime(d, today) > 0 &&
          (compareDateTime(d, in30Days) < 0 ||
            compareDateTime(d, in30Days, 'day') === 0))
      )
    })
    .sort((a, b) =>
      diffMilliseconds(
        toZonedDateTime(b.date),
        toZonedDateTime(a.date),
        'trunc',
      ),
    )
    .map(e => e.description || '')
}
