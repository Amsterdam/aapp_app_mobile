import {formatMonthName} from '@/utils/datetime/formatMonthName'

describe('formatMonthName', () => {
  it('formats a zero-indexed month as its Dutch name', () => {
    expect(formatMonthName(2026, 0)).toBe('januari')
    expect(formatMonthName(2026, 11)).toBe('december')
  })
})
