import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {startOfDay, startOfHour} from '@/utils/datetime/temporal'
import {withDateField} from '@/utils/datetime/withDateField'
import {capitalizeString} from '@/utils/transform/capitalizeString'

type TimeZone = {
  label: string
  start: Temporal.ZonedDateTime
}

const BLOCK_HOURS = [4, 10, 16, 22]

export const getTimeZones = (now: Temporal.ZonedDateTime): TimeZone[] => {
  // Find the nearest block hour <= now
  const rounded = startOfHour(now)
  let blockHour = BLOCK_HOURS[0]

  for (let i = BLOCK_HOURS.length - 1; i >= 0; i--) {
    const candidate = withDateField(startOfDay(now), 'hour', BLOCK_HOURS[i])

    if (
      compareDateTime(rounded, candidate) === 0 ||
      compareDateTime(rounded, candidate) > 0
    ) {
      blockHour = BLOCK_HOURS[i]
      break
    }
  }

  // If now is before 4:00, use yesterday 22:00
  let blockStart = withDateField(startOfDay(now), 'hour', blockHour)

  if (
    blockHour === 4 &&
    compareDateTime(rounded, withDateField(startOfDay(now), 'hour', 4)) < 0
  ) {
    blockStart = withDateField(
      startOfDay(addDateTime(now, -1, 'day')),
      'hour',
      22,
    )
  }

  // Build 4 blocks: nearest hour, +6h, +12h, +18h
  const blocks: TimeZone[] = []

  let start = blockStart

  for (let i = 0; i < 4; i++) {
    const end = addDateTime(start, 6, 'hour')
    const label = `${formatTemporal(start, 'dddd HH.mm')} uur`

    blocks.push({label: capitalizeString(label), start})
    start = end
  }

  return blocks
}
