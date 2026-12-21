import {formatTemporal} from '@/utils/datetime/formatTemporal'

export const formatMonthName = (year: number, monthIndex: number) =>
  formatTemporal(
    Temporal.PlainDate.from({year, month: monthIndex + 1, day: 1}),
    'MMMM',
  )
