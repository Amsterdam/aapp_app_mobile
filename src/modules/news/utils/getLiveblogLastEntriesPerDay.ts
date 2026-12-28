import type {LiveblogItem} from '@/modules/news/types'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const getLiveblogLastEntriesPerDay = (items: LiveblogItem[] = []) =>
  new Set(
    Object.values(
      items.reduce<Record<string, LiveblogItem>>((days, item) => {
        const itemDate = toZonedDateTime(item.creation_datetime)
        const key = formatTemporal(itemDate, 'DD-MM-YYYY')
        const existingItem = days[key]
        const existingDate = existingItem
          ? toZonedDateTime(existingItem.creation_datetime)
          : null

        days[key] =
          existingDate && compareDateTime(existingDate, itemDate) > 0
            ? existingItem
            : item

        return days
      }, {}),
    ),
  )
