import {Column} from '@/components/ui/layout/Column'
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
      <Column>
        <Phrase
          color="negative"
          emphasis="strong"
          testID={`${testID}ClosedLabel`}>
          Gesloten
        </Phrase>
        {!!next && (
          <Phrase color="default">
            {`(We zijn open vanaf ${next.dayLabel} ${next.timeLabel} uur)`}
          </Phrase>
        )}
      </Column>
    )
  }

  return (
    <Column>
      <Phrase
        color="confirm"
        emphasis="strong"
        testID={`${testID}OpenLabel`}>
        Open tot {closingTime} uur
      </Phrase>
      {status === 'open-exception' && (
        <Paragraph>(aangepaste openingstijden)</Paragraph>
      )}
    </Column>
  )
}
