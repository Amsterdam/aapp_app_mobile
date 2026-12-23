import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'

export const toFixedOffsetDate = (
  date: Date | undefined,
  selectedOffset: string,
) => {
  if (!date) {
    return undefined
  }

  const clockDateTime = Temporal.Instant.fromEpochMilliseconds(date.getTime())
    .toZonedDateTimeISO(DEFAULT_TIMEZONE)
    .toPlainDateTime()

  return new Date(
    clockDateTime.toZonedDateTime(selectedOffset).epochMilliseconds,
  )
}
