import {diffMilliseconds} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const getIsAccessCodeWithinDuration = (timestamp?: number) => {
  const codeValidDurationInMinutes = 5
  const msToMinutes = 1000 * 60

  if (!timestamp) {
    return false
  }

  return (
    Math.abs(
      diffMilliseconds(
        toZonedDateTime(timestamp),
        toZonedDateTime(Date.now()),
        'trunc',
      ),
    ) <=
    codeValidDurationInMinutes * msToMinutes
  )
}
