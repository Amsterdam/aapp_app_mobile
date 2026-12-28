import {secondsToNanoseconds} from '@/utils/datetime/secondsToNanoseconds'

describe('secondsToNanoseconds', () => {
  it('converts seconds to nanoseconds', () => {
    expect(secondsToNanoseconds(1)).toBe(1_000_000_000)
    expect(secondsToNanoseconds(60)).toBe(60_000_000_000)
  })
})
