import type {ParkingPermit} from '@/modules/parking/types'
import {formatDateTimeToDisplay} from '@/utils/datetime/formatDateTimeToDisplay'
import {tryToZonedDateTime} from '@/utils/datetime/tryToZonedDateTime'

export const BASE_STRING = 'U kunt een parkeersessie starten vanaf'

export const getPermitStartDateString = (
  started_at: ParkingPermit['started_at'],
) => {
  const startDateTime = tryToZonedDateTime(started_at)

  if (!startDateTime) return ''

  return `${BASE_STRING} ${formatDateTimeToDisplay(startDateTime, false).toLowerCase()}.`
}
