import {FractionCode, WasteGuideResponse} from '@/modules/waste-guide/types'
import {getWasteCalendarListSections} from '@/modules/waste-guide/utils/getWasteCalendarListSections'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {startOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('getWasteCalendarListSections', () => {
  const today = startOfDay(toZonedDateTime())
  const yesterday = addDateTime(today, -1, 'day')
  const nextMonth = addDateTime(today, 1, 'month')
  const calendar: WasteGuideResponse['calendar'] = [
    {
      alert: '',
      code: FractionCode.Rest,
      curb_rules_from: '',
      curb_rules_to: '',
      date: formatTemporal(today, 'YYYY-MM-DD'),
      label: 'Restafval',
    },
    {
      alert: '',
      code: FractionCode.Papier,
      curb_rules_from: '',
      curb_rules_to: '',
      date: formatTemporal(today, 'YYYY-MM-DD'),
      label: 'Papier',
    },
    {
      alert: '',
      code: FractionCode.GFT,
      curb_rules_from: '',
      curb_rules_to: '',
      date: formatTemporal(nextMonth, 'YYYY-MM-DD'),
      label: 'GFT',
    },
    {
      alert: '',
      code: FractionCode.Glas,
      curb_rules_from: '',
      curb_rules_to: '',
      date: formatTemporal(yesterday, 'YYYY-MM-DD'),
      label: 'Glas',
    },
  ]

  it('groups events by month and date', () => {
    const {sectionList} = getWasteCalendarListSections(calendar)

    expect(sectionList.length).toBeGreaterThan(0)
    // Should have at least two months (this and next)
    expect(
      sectionList.some(s =>
        s.data.some(d => d.date === formatTemporal(today, 'YYYY-MM-DD')),
      ),
    ).toBe(true)
    expect(
      sectionList.some(s =>
        s.data.some(d => d.date === formatTemporal(nextMonth, 'YYYY-MM-DD')),
      ),
    ).toBe(true)
  })
  it('groups multiple events on the same date', () => {
    const {sectionList} = getWasteCalendarListSections(calendar)
    const todaySection = sectionList.find(s =>
      s.data.some(d => d.date === formatTemporal(today, 'YYYY-MM-DD')),
    )
    const todayData = todaySection?.data.find(
      d => d.date === formatTemporal(today, 'YYYY-MM-DD'),
    )

    expect(todayData?.events.length).toBe(2)
  })
  it('returns eventsToday for today', () => {
    const {eventsToday} = getWasteCalendarListSections(calendar)

    expect(eventsToday).toHaveLength(2)
    expect(eventsToday[0].date).toBe(formatTemporal(today, 'YYYY-MM-DD'))
  })
  it('returns empty eventsToday if no events today', () => {
    const calendarNoToday = calendar.filter(
      e => e.date !== formatTemporal(today, 'YYYY-MM-DD'),
    )
    const {eventsToday} = getWasteCalendarListSections(calendarNoToday)

    expect(eventsToday).toHaveLength(0)
  })
})
