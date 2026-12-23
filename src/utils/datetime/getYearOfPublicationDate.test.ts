import {getYearOfPublicationDate} from '@/utils/datetime/getYearOfPublicationDate'

describe('getYearOfPublicationDate', () => {
  it.each([
    ['2027-01-01', '2027'],
    ['2027-01-01T00:30:00', '2027'],
    ['2027-01-01T00:30:00+01:00', '2027'],
    ['2026-12-31T23:30:00Z', '2027'],
    [Date.parse('2026-12-31T23:30:00Z'), '2027'],
  ])('returns the Amsterdam publication year for %s', (date, expectedYear) => {
    expect(getYearOfPublicationDate(date)).toBe(expectedYear)
  })

  it.each(['', 0])('preserves the empty result for %s', date => {
    expect(getYearOfPublicationDate(date)).toBe('')
  })

  it('rejects invalid publication dates', () => {
    expect(getYearOfPublicationDate('invalid-date')).toBe('')
  })
})
