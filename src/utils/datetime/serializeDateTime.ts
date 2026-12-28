import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'

export const serializeDateTime = (value: Temporal.ZonedDateTime): string =>
  value
    .withTimeZone(DEFAULT_TIMEZONE)
    .toString({timeZoneName: 'never', fractionalSecondDigits: 3})
