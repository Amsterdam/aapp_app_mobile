import {CityOffice} from '@/modules/contact/types'
import {dayjs} from '@/utils/datetime/dayjs'
import {getUpcomingExceptionDescriptions} from '@/utils/openingTimes/getUpcomingExceptionDescriptions'

describe('getUpcomingExceptionDescriptions', () => {
  const today = dayjs().startOf('day')
  const in3Days = today.add(3, 'day').format('YYYY-MM-DD')
  const in31Days = today.add(31, 'day').format('YYYY-MM-DD')

  const exceptions: CityOffice['visitingHours']['exceptions'] = [
    {
      date: today.add(1, 'day').format('YYYY-MM-DD'),
      description: 'Morgen gesloten',
    },
    {date: in3Days, description: 'Overmorgen open tot 12:00'},
    {date: today.format('YYYY-MM-DD'), description: 'Vandaag open tot 12:00'},
    {date: in31Days, description: 'Volgende maand gesloten'},
    {
      date: today.subtract(1, 'day').format('YYYY-MM-DD'),
      description: 'Gisteren open',
    },
    {date: today.add(2, 'day').format('YYYY-MM-DD'), description: ''},
  ]

  it('includes exceptions after day 7 through day 30', () => {
    const result = getUpcomingExceptionDescriptions([
      {
        date: today.add(30, 'day').format('YYYY-MM-DD'),
        description: 'Day 30 exception',
      },
      {
        date: today.add(8, 'day').format('YYYY-MM-DD'),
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
