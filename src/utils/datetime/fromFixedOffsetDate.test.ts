import {fromFixedOffsetDate} from '@/utils/datetime/fromFixedOffsetDate'

describe('fromFixedOffsetDate', () => {
  it.each([
    {
      description:
        'interprets summer clock fields reported with a winter offset',
      date: '2027-07-12T14:14:15.123Z',
      selectedOffset: '+01:00',
      expectedDate: '2027-07-12T13:14:15.123Z',
    },
    {
      description:
        'interprets winter clock fields reported with a summer offset',
      date: '2027-01-12T13:14:15.123Z',
      selectedOffset: '+02:00',
      expectedDate: '2027-01-12T14:14:15.123Z',
    },
    {
      description: 'preserves the instant when the offsets match',
      date: '2027-07-12T13:14:15.123Z',
      selectedOffset: '+02:00',
      expectedDate: '2027-07-12T13:14:15.123Z',
    },
    {
      description: 'preserves the local date when crossing UTC midnight',
      date: '2027-07-13T00:30:00.000Z',
      selectedOffset: '+01:00',
      expectedDate: '2027-07-12T23:30:00.000Z',
    },
  ])('$description', ({date, selectedOffset, expectedDate}) => {
    const result = fromFixedOffsetDate(new Date(date), selectedOffset)

    expect(result.epochMilliseconds).toBe(new Date(expectedDate).getTime())
    expect(result.timeZoneId).toBe('Europe/Amsterdam')
  })

  it.each([
    {
      description:
        'rejects a nonexistent Amsterdam time during the spring change',
      date: '2027-03-28T01:30:00Z',
    },
    {
      description:
        'rejects an ambiguous Amsterdam time during the autumn change',
      date: '2027-10-31T01:30:00Z',
    },
  ])('$description', ({date}) => {
    expect(() => fromFixedOffsetDate(new Date(date), '+01:00')).toThrow(
      RangeError,
    )
  })
})
