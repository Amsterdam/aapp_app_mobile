import {toFixedOffsetDate} from '@/utils/datetime/toFixedOffsetDate'

describe('toFixedOffsetDate', () => {
  it.each([
    {
      description: 'encodes summer clock fields using a winter offset',
      date: '2027-07-12T13:14:15.123Z',
      selectedOffset: '+01:00',
      expectedDate: '2027-07-12T14:14:15.123Z',
    },
    {
      description: 'encodes winter clock fields using a summer offset',
      date: '2027-01-12T14:14:15.123Z',
      selectedOffset: '+02:00',
      expectedDate: '2027-01-12T13:14:15.123Z',
    },
    {
      description: 'preserves the instant when the offsets match',
      date: '2027-07-12T13:14:15.123Z',
      selectedOffset: '+02:00',
      expectedDate: '2027-07-12T13:14:15.123Z',
    },
    {
      description: 'preserves the local date when crossing UTC midnight',
      date: '2027-07-12T23:30:00.000Z',
      selectedOffset: '+01:00',
      expectedDate: '2027-07-13T00:30:00.000Z',
    },
  ])('$description', ({date, selectedOffset, expectedDate}) => {
    expect(
      toFixedOffsetDate(new Date(date), selectedOffset)?.toISOString(),
    ).toBe(expectedDate)
  })

  it('returns undefined for an absent bound', () => {
    expect(toFixedOffsetDate(undefined, '+01:00')).toBeUndefined()
  })
})
