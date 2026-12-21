import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {fromUnixSeconds} from '@/utils/datetime/fromUnixSeconds'

export const getOpeningTimes = (openingTimes: number[][] | undefined) => {
  if (!openingTimes || !openingTimes.length) {
    return ''
  }

  const [start, end] = openingTimes[0]

  if (typeof start !== 'number' || typeof end !== 'number') {
    return ''
  }

  const startDate = fromUnixSeconds(start)
  const endDate = fromUnixSeconds(end)

  return `${formatTemporal(startDate, 'HH.mm')} tot ${formatTemporal(endDate, 'HH.mm')} uur`
}
