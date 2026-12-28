export const toISOString = (dateTime: Temporal.ZonedDateTime): string =>
  dateTime.toInstant().toString({fractionalSecondDigits: 3})
