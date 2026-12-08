import {MetaDataCard} from '@/components/ui/MetaDataCard'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Phrase} from '@/components/ui/text/Phrase'
import type {TestProps} from '@/components/ui/types'
import type {VisitingHour, ExceptionDate} from '@/types/openingTimes'
import {getNextOpening} from '@/utils/openingTimes/getNextOpening'
import {getVisitingHoursTodayStatus} from '@/utils/openingTimes/getVisitingHoursTodayStatus'

type Props = {
  visitingHours: VisitingHour[]
  visitingHoursExceptions: ExceptionDate[]
} & TestProps

export const VisitingHoursToday = ({
  visitingHours,
  visitingHoursExceptions,
  testID,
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
        testID={`${testID}ClosedLabel`}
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
      testID={`${testID}OpenLabel`}
      title={`Open tot ${closingTime} uur`}>
      {status === 'open-exception' && (
        <Paragraph>(aangepaste openingstijden)</Paragraph>
      )}
    </MetaDataCard>
  )
}
