import {MetaDataCard} from '@/components/ui/MetaDataCard'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Phrase} from '@/components/ui/text/Phrase'
import type {VisitingHour, ExceptionDate} from '@/types/openingTimes'
import {getNextOpening} from '@/utils/openingTimes/getNextOpening'
import {getVisitingHoursTodayStatus} from '@/utils/openingTimes/getVisitingHoursTodayStatus'

type Props = {
  visitingHours: VisitingHour[]
  visitingHoursExceptions: ExceptionDate[]
}

export const VisitingHoursToday = ({
  visitingHours,
  visitingHoursExceptions,
}: Props) => {
  const {closingTime, status} = getVisitingHoursTodayStatus(
    visitingHours,
    visitingHoursExceptions,
  )

  if (status === 'closed') {
    const next = getNextOpening(visitingHours, visitingHoursExceptions)

    return (
      <MetaDataCard
        color="negative"
        iconName="clock"
        testID="ContactVisitingHoursTodayClosedCard"
        title={'Gesloten'}>
        {!!next && (
          <Phrase color="default">
            {`(We zijn open vanaf ${next.dayLabel} ${next.timeLabel} uur)`}
          </Phrase>
        )}
      </MetaDataCard>
    )
  }

  return (
    <MetaDataCard
      color="confirm"
      iconName="clock"
      testID="ContactVisitingHoursTodayOpenCard"
      title={`Open tot ${closingTime} uur`}>
      {status === 'open-exception' && (
        <Paragraph>(aangepaste openingstijden)</Paragraph>
      )}
    </MetaDataCard>
  )
}
