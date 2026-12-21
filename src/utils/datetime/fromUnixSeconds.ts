import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const fromUnixSeconds = (seconds: number) =>
  toZonedDateTime(seconds * 1000)
