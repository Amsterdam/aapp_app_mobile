import {formatTimeToDisplay} from '@/utils/datetime/formatTimeToDisplay'

describe('formatTimeToDisplay', () => {
  it('should work with a full date', () => {
    expect(formatTimeToDisplay('2023-10-01T12:00:00Z')).toEqual('14.00')
  })
  it('should work with only a time', () => {
    expect(formatTimeToDisplay('12:00:00')).toEqual('12.00')
  })
  it('normalizes a timestamp with a zone annotation before displaying its clock time', () => {
    expect(
      formatTimeToDisplay('2026-12-31T23:30:00-05:00[America/New_York]'),
    ).toBe('05.30')
  })
  it.each(['24:00', '24:00:00'])(
    'preserves the clock-only midnight display policy for %s',
    time => {
      expect(formatTimeToDisplay(time)).toBe('00.00')
      expect(formatTimeToDisplay(time, {replaceMidnightBy24: true})).toBe(
        '24.00',
      )
    },
  )
})
