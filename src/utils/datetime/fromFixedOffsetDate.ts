import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'

export const fromFixedOffsetDate = (
  date: Date,
  selectedOffset: string,
): Temporal.ZonedDateTime => {
  const clockDateTime = Temporal.Instant.fromEpochMilliseconds(date.getTime())
    .toZonedDateTimeISO(selectedOffset)
    .toPlainDateTime()

  return clockDateTime.toZonedDateTime(DEFAULT_TIMEZONE, {
    disambiguation: 'reject',
  })
}
