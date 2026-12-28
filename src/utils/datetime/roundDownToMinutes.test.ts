import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {roundDownToMinutes} from '@/utils/datetime/roundDownToMinutes'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

describe('roundDownToMinutes', () => {
  it('should round down to the nearest minute', () => {
    const date = toZonedDateTime('2023-10-01T12:34:56')
    const roundedDate = roundDownToMinutes(date)

    expect(formatTemporal(roundedDate, 'YYYY-MM-DDTHH:mm:ss')).toBe(
      '2023-10-01T12:34:00',
    )
  })
  it('precise minute time should not change', () => {
    const date = toZonedDateTime('2023-10-01T12:35:00')
    const roundedDate = roundDownToMinutes(date)

    expect(formatTemporal(roundedDate, 'YYYY-MM-DDTHH:mm:ss')).toBe(
      '2023-10-01T12:35:00',
    )
  })
})
