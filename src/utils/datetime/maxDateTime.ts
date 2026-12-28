import {compareDateTime} from '@/utils/datetime/compareDateTime'

export const maxDateTime = (
  first: Temporal.ZonedDateTime,
  ...remaining: Temporal.ZonedDateTime[]
) =>
  remaining.reduce(
    (maximum, value) => (compareDateTime(value, maximum) > 0 ? value : maximum),
    first,
  )
