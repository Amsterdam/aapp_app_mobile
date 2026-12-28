import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

/**
 * Compares two sortable items by their start date and time.
 * @param a The first sortable item to compare
 * @param b The second sortable item to compare
 * @returns A negative number if a is before b, a positive number if a is after b, or 0 if they are equal
 */
export const compareSortableItemsByStartDateTime = <
  T extends {start_date_time: string},
>(
  a: T,
  b: T,
) =>
  compareDateTime(
    toZonedDateTime(a.start_date_time),
    toZonedDateTime(b.start_date_time),
  )
