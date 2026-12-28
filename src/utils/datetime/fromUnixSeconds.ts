import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const fromUnixSeconds = (seconds: number) =>
  toZonedDateTime(Math.trunc(seconds * 1000))
