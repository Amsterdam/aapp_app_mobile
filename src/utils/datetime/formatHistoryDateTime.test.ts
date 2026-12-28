import {addDateTime} from '@/utils/datetime/addDateTime'
import {formatHistoryDateTime} from '@/utils/datetime/formatHistoryDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {weekDays} from '@/utils/datetime/weekDays'
import {withTimeFields} from '@/utils/datetime/withTimeFields'

describe('formatHistoryDateTime', () => {
  test('Some time today', () => {
    const date = withTimeFields(toZonedDateTime(), {
      hours: 13,
      minutes: 26,
      seconds: 0,
    })

    expect(formatHistoryDateTime(date)).toBe('13.26 uur')
  })
  test('Some time yesterday', () => {
    const date = addDateTime(toZonedDateTime(), -1, 'day')

    expect(formatHistoryDateTime(date)).toBe('gisteren')
  })
  test('Some time in the past 6 days', () => {
    const date = addDateTime(toZonedDateTime(), -2, 'day')

    expect(formatHistoryDateTime(date)).toBe(weekDays[date.dayOfWeek % 7])
  })
  test('Some time 7 days ago', () => {
    const date = addDateTime(toZonedDateTime(), -7, 'day')

    expect(formatHistoryDateTime(date)).toBe(formatTemporal(date, 'D MMMM'))
  })
})
