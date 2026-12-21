import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'
import {diffSeconds} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const MARGIN = 120 // seconds

export const isLocalTimeSameAsServerTime = (serverTime?: string) => {
  if (!serverTime) {
    return true
  }

  const isTimeZoneSame =
    DEFAULT_TIMEZONE === Intl.DateTimeFormat().resolvedOptions().timeZone

  const localNow = toZonedDateTime()
  const serverNow = toZonedDateTime(serverTime)

  const diffInSeconds = Math.abs(diffSeconds(serverNow, localNow, 'trunc'))

  return diffInSeconds < MARGIN && isTimeZoneSame
}
