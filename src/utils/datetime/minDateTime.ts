import {compareDateTime} from '@/utils/datetime/compareDateTime'

export const minDateTime = (
  first: Temporal.ZonedDateTime,
  ...remaining: Temporal.ZonedDateTime[]
) =>
  remaining.reduce(
    (minimum, value) => (compareDateTime(value, minimum) < 0 ? value : minimum),
    first,
  )
