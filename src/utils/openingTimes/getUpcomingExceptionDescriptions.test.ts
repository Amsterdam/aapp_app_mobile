import {CityOffice} from '@/modules/contact/types'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {startOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {getUpcomingExceptionDescriptions} from '@/utils/openingTimes/getUpcomingExceptionDescriptions'

describe('getUpcomingExceptionDescriptions', () => {
  const today = startOfDay(toZonedDateTime())
  const in3Days = formatTemporal(addDateTime(today, 3, 'day'), 'YYYY-MM-DD')
  const in31Days = formatTemporal(addDateTime(today, 31, 'day'), 'YYYY-MM-DD')
  const exceptions: CityOffice['visitingHours']['exceptions'] = [
    {
      date: formatTemporal(addDateTime(today, 1, 'day'), 'YYYY-MM-DD'),
      description: 'Morgen gesloten',
    },
    {date: in3Days, description: 'Overmorgen open tot 12:00'},
    {
      date: formatTemporal(today, 'YYYY-MM-DD'),
      description: 'Vandaag open tot 12:00',
    },
    {date: in31Days, description: 'Volgende maand gesloten'},
    {
      date: formatTemporal(addDateTime(today, -1, 'day'), 'YYYY-MM-DD'),
      description: 'Gisteren open',
    },
    {
      date: formatTemporal(addDateTime(today, 2, 'day'), 'YYYY-MM-DD'),
      description: '',
    },
  ]

  it('includes exceptions after day 7 through day 30', () => {
    const result = getUpcomingExceptionDescriptions([
      {
        date: formatTemporal(addDateTime(today, 30, 'day'), 'YYYY-MM-DD'),
        description: 'Day 30 exception',
      },
      {
        date: formatTemporal(addDateTime(today, 8, 'day'), 'YYYY-MM-DD'),
        description: 'Day 8 exception',
      },
    ])

    expect(result).toEqual(['Day 8 exception', 'Day 30 exception'])
  })
  it('returns only descriptions for the next 30 days, sorted by date', () => {
    const result = getUpcomingExceptionDescriptions(exceptions)

    expect(result).toEqual([
      'Vandaag open tot 12:00',
      'Morgen gesloten',
      '',
      'Overmorgen open tot 12:00',
    ])
  })
  it('returns an empty array if no exceptions in next 30 days', () => {
    const result = getUpcomingExceptionDescriptions([
      {date: in31Days, description: 'Volgende maand gesloten'},
    ])

    expect(result).toEqual([])
  })
  it('returns an empty array if input is empty array', () => {
    expect(getUpcomingExceptionDescriptions([])).toEqual([])
  })
})
