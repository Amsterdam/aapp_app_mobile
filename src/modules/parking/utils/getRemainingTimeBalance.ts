import type {PaymentZone} from '@/modules/parking/types'
import {getPaymentZoneDay} from '@/modules/parking/utils/paymentZone'
import {maxDateTime} from '@/utils/datetime/maxDateTime'
import {minDateTime} from '@/utils/datetime/minDateTime'
import {diffSeconds} from '@/utils/datetime/temporal'
import {weekDayNumber} from '@/utils/datetime/weekdayToNumber'
import {withTimeFields} from '@/utils/datetime/withTimeFields'

export const getRemainingTimeBalance = (
  timeBalance: number | undefined,
  startTime: Temporal.ZonedDateTime | undefined,
  endTime: Temporal.ZonedDateTime | undefined,
  paymentZone: PaymentZone | undefined,
  canSelectZone: boolean = true,
) => {
  let remainingTimeBalance = timeBalance

  if (timeBalance === undefined) {
    return
  }

  if (startTime && endTime && paymentZone) {
    // Get the weekday number for the start time
    const weekday = weekDayNumber(startTime)
    // Find the PaymentZoneDay for this weekday
    const paymentZoneDay = getPaymentZoneDay(paymentZone, weekday)

    if (!paymentZoneDay) {
      return
    }

    // Calculate the allowed interval for parking on this day
    const [startHour, startMinute] = paymentZoneDay.start_time
      .split(':')
      .map(Number)
    const [endHour, endMinute] = paymentZoneDay.end_time.split(':').map(Number)
    const allowedStart = withTimeFields(startTime, {
      hours: startHour,
      minutes: startMinute,
      seconds: 0,
    })
    const allowedEnd = withTimeFields(startTime, {
      hours: endHour,
      minutes: endMinute,
      seconds: 0,
    })

    // Clamp the session to the allowed interval
    const sessionStart = maxDateTime(allowedStart, startTime)
    const sessionEnd = minDateTime(endTime, allowedEnd)

    const durationSeconds = Math.max(
      diffSeconds(sessionStart, sessionEnd, 'trunc'),
      0,
    )

    remainingTimeBalance = timeBalance - durationSeconds
  } else if (!canSelectZone && startTime && endTime) {
    const durationSeconds = Math.max(
      diffSeconds(startTime, endTime, 'trunc'),
      0,
    )

    remainingTimeBalance = timeBalance - durationSeconds
  }

  return remainingTimeBalance
}
