import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const sortByDateDescending = <
  T extends Record<K, string | number>,
  K extends keyof T,
>(
  array: T[],
  key: K,
) =>
  array.slice().sort((a, b) => {
    const aDate = toZonedDateTime(a[key])
    const bDate = toZonedDateTime(b[key])

    if (compareDateTime(aDate, bDate) === 0) {
      return 0
    }

    return compareDateTime(aDate, bDate) < 0 ? 1 : -1
  })
