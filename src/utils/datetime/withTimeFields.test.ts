import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withTimeFields} from '@/utils/datetime/withTimeFields'

describe('withTimeFields', () => {
  it('sets hours, minutes, and seconds while preserving the date and milliseconds', () => {
    const date = toZonedDateTime('2025-09-05T07:08:09.123')

    const result = withTimeFields(date, {
      hours: 10,
      minutes: 11,
      seconds: 12,
    })

    expect(result.toPlainDateTime().toString()).toBe('2025-09-05T10:11:12.123')
  })
})
