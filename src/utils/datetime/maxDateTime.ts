export const maxDateTime = (
  first: Temporal.ZonedDateTime,
  ...remaining: Temporal.ZonedDateTime[]
) =>
  remaining.reduce(
    (maximum, value) =>
      Temporal.ZonedDateTime.compare(value, maximum) > 0 ? value : maximum,
    first,
  )
