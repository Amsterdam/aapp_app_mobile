import {WasteGuideResponse} from '@/modules/waste-guide/types'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {startOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const getWasteCalendarListSections = (
  calendar: WasteGuideResponse['calendar'],
) => {
  // Group events by date
  const eventsByDate: Record<string, typeof calendar> = {}

  for (const event of calendar) {
    if (!eventsByDate[event.date]) {
      eventsByDate[event.date] = []
    }

    eventsByDate[event.date].push(event)
  }

  // Find events for today
  const today = startOfDay(toZonedDateTime())
  const eventsToday = eventsByDate[formatTemporal(today, 'YYYY-MM-DD')] || []

  // Group by month, but each item is a date with all its events
  const dateGroups = Object.values(eventsByDate)
  const sections = dateGroups.reduce(
    (acc, events) => {
      const date = events[0].date
      const eventDate = toZonedDateTime(date)
      const isToday = compareDateTime(eventDate, today, 'day') === 0
      const month = formatTemporal(eventDate, 'MMMM YYYY')

      if (!acc[month]) {
        acc[month] = {title: month, data: []}
      }

      acc[month].data.push({date, eventDate, isToday, events})

      return acc
    },
    {} as Record<
      string,
      {
        data: {
          date: string
          eventDate: Temporal.ZonedDateTime
          events: typeof calendar
          isToday: boolean
        }[]
        title: string
      }
    >,
  )

  return {sectionList: Object.values(sections), eventsToday, today}
}
