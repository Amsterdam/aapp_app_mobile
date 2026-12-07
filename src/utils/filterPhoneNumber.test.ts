import {filterPhoneNumber} from '@/utils/filterPhoneNumber'

describe('filterPhoneNumber', () => {
  it('should remove non-numeric characters from the phone number', () => {
    expect(filterPhoneNumber('123-456-7890')).toBe('1234567890')
    expect(filterPhoneNumber('+31 (234) 567-8901')).toBe('+312345678901')
    expect(filterPhoneNumber('+31 (234) 567-8901ab')).toBe('+312345678901')
  })

  it('should handle null or undefined input', () => {
    expect(filterPhoneNumber(null as unknown as string)).toBe('')
    expect(filterPhoneNumber(undefined as unknown as string)).toBe('')
  })
})
