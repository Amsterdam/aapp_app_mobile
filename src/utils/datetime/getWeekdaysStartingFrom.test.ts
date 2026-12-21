import {getWeekdaysStartingFrom} from '@/utils/datetime/getWeekdaysStartingFrom'

const fullWeekdays = [
  'zondag',
  'maandag',
  'dinsdag',
  'woensdag',
  'donderdag',
  'vrijdag',
  'zaterdag',
]
const abbreviatedWeekdays = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za']

describe('getWeekdaysStartingFrom', () => {
  it('returns full weekday names starting on Sunday by default', () => {
    expect(getWeekdaysStartingFrom()).toEqual(fullWeekdays)
  })

  it('returns abbreviated weekday names starting from the given index', () => {
    expect(getWeekdaysStartingFrom(1, true)).toEqual([
      ...abbreviatedWeekdays.slice(1),
      abbreviatedWeekdays[0],
    ])
  })

  it('uses the defaults when arguments are undefined', () => {
    expect(getWeekdaysStartingFrom(undefined, undefined)).toEqual(fullWeekdays)
  })

  it('starts at the final weekday when given the final valid index', () => {
    expect(getWeekdaysStartingFrom(6)).toEqual([
      ...fullWeekdays.slice(6),
      ...fullWeekdays.slice(0, 6),
    ])
  })

  it('wraps from the end of the week for a negative index', () => {
    expect(getWeekdaysStartingFrom(-1)).toEqual([
      ...fullWeekdays.slice(-1),
      ...fullWeekdays.slice(0, -1),
    ])
  })

  it('returns the original order when the index is beyond the week', () => {
    expect(getWeekdaysStartingFrom(7)).toEqual(fullWeekdays)
  })

  it('treats a null starting index as zero', () => {
    // @ts-expect-error Intentionally test runtime behavior with a null argument.
    expect(getWeekdaysStartingFrom(null)).toEqual(fullWeekdays)
  })

  it('uses full weekday names when the abbreviated flag is null', () => {
    // @ts-expect-error Intentionally test runtime behavior with a null argument.
    expect(getWeekdaysStartingFrom(0, null)).toEqual(fullWeekdays)
  })
})
