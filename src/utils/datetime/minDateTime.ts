export const minDateTime = (
  first: Temporal.ZonedDateTime,
  ...remaining: Temporal.ZonedDateTime[]
) =>
  remaining.reduce(
    (minimum, value) =>
      Temporal.ZonedDateTime.compare(value, minimum) < 0 ? value : minimum,
    first,
  )
