import {useMemo} from 'react'
import {Phrase} from '@/components/ui/text/Phrase'
import {WasteGuideCalendarCell} from '@/modules/waste-guide/components/calendar/WasteGuideCalendarCell'
import {
  EmptyWasteGuideCalendarDayEvents,
  WasteGuideCalendarDayEvents,
} from '@/modules/waste-guide/components/calendar/WasteGuideCalendarDayEvents'
import {useEventsByDate} from '@/modules/waste-guide/hooks/useEventsByDate'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {isToday} from '@/utils/datetime/isToday'
import {isTomorrow} from '@/utils/datetime/isTomorrow'

type Props = {day: Temporal.ZonedDateTime | null}

export const WasteGuideCalendarDay = ({day}: Props) => {
  const eventsByDate = useEventsByDate()

  const {
    accessibilityLabel,
    emphasis,
    secondary,
    dayEvents = [],
  } = useMemo(() => {
    if (!day) {
      return {}
    }

    const events = eventsByDate[formatTemporal(day, 'YYYY-MM-DD')]
    const isTomorrowDay = isTomorrow(day)
    const isTodayDay = isToday(day)
    const isWeekendDay = day.dayOfWeek % 7 === 6 || day.dayOfWeek % 7 === 0
    const label = [
      formatTemporal(day, 'dddd D MMMM'),
      isTodayDay && 'vandaag',
      isTomorrowDay && 'morgen',
      events?.length
        ? events.map(event => event.label).join(', ')
        : 'Geen ophaaldag',
    ]
      .filter(Boolean)
      .join(', ')

    return {
      accessibilityLabel: label,
      emphasis: isTodayDay,
      secondary: isWeekendDay,
      dayEvents: events,
    }
  }, [day, eventsByDate])

  return (
    <WasteGuideCalendarCell
      accessibilityLabel={accessibilityLabel}
      emphasis={emphasis}>
      {!!day && (
        <>
          <Phrase
            accessible={false}
            color={secondary ? 'secondary' : undefined}
            emphasis={emphasis ? 'strong' : undefined}>
            {day.day}
          </Phrase>
          {dayEvents?.length ? (
            <WasteGuideCalendarDayEvents dayEvents={dayEvents} />
          ) : (
            <EmptyWasteGuideCalendarDayEvents />
          )}
        </>
      )}
    </WasteGuideCalendarCell>
  )
}
