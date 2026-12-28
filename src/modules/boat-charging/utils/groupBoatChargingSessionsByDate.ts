import type {BoatChargingSession} from '@/modules/boat-charging/types'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatDateToDisplay} from '@/utils/datetime/formatDateToDisplay'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export type Section = {
  data: BoatChargingSession[]
  title: string
}

export const groupBoatChargingSessionsByDate = (
  sessions: BoatChargingSession[] | undefined,
): Section[] =>
  [...(sessions ?? [])]
    .sort((a, b) =>
      a.start_date_time === b.start_date_time
        ? 0
        : compareDateTime(
            toZonedDateTime(b.start_date_time ?? b.created_date_time),
            toZonedDateTime(a.start_date_time ?? a.created_date_time),
          ),
    )
    .reduce<Section[]>((result, session) => {
      const date = formatDateToDisplay(
        session.start_date_time ?? session.created_date_time,
        {todayAsDate: false, yesterdayAsDate: false},
      )
      const section = result.find(s => s.title === date)

      if (section) {
        section.data.push(session)
      } else {
        result.push({title: date, data: [session]})
      }

      return result
    }, [])
