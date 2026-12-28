import type {VisitingHour} from '@/types/openingTimes'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {weekDays} from '@/utils/datetime/weekDays'
import {withTimeFields} from '@/utils/datetime/withTimeFields'

const groupByOpeningHours = (visitingHours: VisitingHour[]) => {
  const groups: Record<string, number[]> = {}

  visitingHours.forEach(hour => {
    const key = `${hour.opening.hours}:${hour.opening.minutes}-${hour.closing.hours}:${hour.closing.minutes}`

    if (!groups[key]) {
      groups[key] = []
    }

    groups[key].push(hour.dayOfWeek)
  })

  return groups
}

const formatTime = (hours: number, minutes: number) =>
  formatTemporal(
    withTimeFields(toZonedDateTime(), {hours, minutes, seconds: 0}),
    'HH.mm',
  )

const joinDays = (days: number[]) => {
  const names = days.map(d => weekDays[d])

  if (names.length === 1) {
    return names[0][0].toUpperCase() + names[0].slice(1)
  }

  if (names.length === 2) {
    return names[0][0].toUpperCase() + names[0].slice(1) + ' en ' + names[1]
  }

  return (
    names
      .slice(0, -1)
      .map((n, i) => (i === 0 ? n[0].toUpperCase() + n.slice(1) : n))
      .join(', ') +
    ' en ' +
    names[names.length - 1]
  )
}

const sortDaysChronologically = (groups: Record<string, number[]>) =>
  Object.entries(groups).sort((a, b) => {
    const aNum = a[1][0]
    const bNum = b[1][0]

    if (aNum === 0 && bNum !== 0) {
      return 1
    }

    if (bNum === 0 && aNum !== 0) {
      return -1
    }

    return aNum - bNum
  })

export const getGroupedOpeningHours = (visitingHours: VisitingHour[]) => {
  const groups = groupByOpeningHours(visitingHours)

  return sortDaysChronologically(groups).map(([key, days]) => {
    const [open, close] = key.split('-')
    const [openH, openM] = open.split(':').map(Number)
    const [closeH, closeM] = close.split(':').map(Number)
    const sortedDays = Array.from(days).sort((a, b) => a - b)

    return `${joinDays(sortedDays)} van ${formatTime(openH, openM)} uur tot ${formatTime(closeH, closeM)} uur`
  })
}
