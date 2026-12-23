import {DEFAULT_TIMEZONE} from '@/utils/datetime/temporal'

export const normalizeDateString = (value: string): string => {
  const partialDate = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(value)

  if (partialDate) {
    const [, year, month = '1', day = '1'] = partialDate

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }

  const slashDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value)

  if (slashDate) {
    const [, month, day, year] = slashDate

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }

  const monthFirst =
    /^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})(?:\s+(\d{2}:\d{2}(?::\d{2})?))?$/i.exec(
      value,
    )
  const yearFirst =
    /^(\d{4})\s+([a-z]+)\s+(\d{1,2})(?:\s+(\d{2}:\d{2}(?::\d{2})?))?$/i.exec(
      value,
    )

  if (!monthFirst && !yearFirst) {
    return value
  }

  const monthName = (monthFirst?.[1] ?? yearFirst?.[2])?.toLowerCase()
  const year = monthFirst?.[3] ?? yearFirst?.[1]
  const day = monthFirst?.[2] ?? yearFirst?.[3]
  const time = monthFirst?.[4] ?? yearFirst?.[4]
  const month = Array.from({length: 12}, (_, index) => index + 1).find(
    candidate => {
      const date = Temporal.PlainDate.from({
        year: 2000,
        month: candidate,
        day: 1,
      })

      return ['en', 'nl-NL'].some(locale =>
        ['long', 'short'].some(
          style =>
            date
              .toLocaleString(locale, {
                timeZone: DEFAULT_TIMEZONE,
                month: style === 'long' ? 'long' : 'short',
              })
              .replace(/\.$/, '')
              .toLowerCase() === monthName,
        ),
      )
    },
  )

  if (!month || !year || !day) {
    throw new RangeError(`Invalid date: ${value}`)
  }

  const calendarDate = `${year}-${month.toString().padStart(2, '0')}-${day.padStart(2, '0')}`

  return time ? `${calendarDate}T${time}` : calendarDate
}
