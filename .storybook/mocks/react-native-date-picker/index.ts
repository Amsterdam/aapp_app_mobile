import {createElement} from 'react'

type Props = {
  date: Date
  mode?: 'date' | 'time' | 'datetime'
  onDateChange?: (date: Date) => void
  timeZoneOffsetInMinutes?: number
}

const DatePicker = ({
  date,
  mode = 'datetime',
  onDateChange,
  timeZoneOffsetInMinutes = 0,
}: Props) => {
  const sign = timeZoneOffsetInMinutes < 0 ? '-' : '+'
  const absoluteOffset = Math.abs(timeZoneOffsetInMinutes)
  const hours = Math.floor(absoluteOffset / 60)
    .toString()
    .padStart(2, '0')
  const minutes = (absoluteOffset % 60).toString().padStart(2, '0')
  const offset = `${sign}${hours}:${minutes}`
  const selectedDate = Temporal.Instant.fromEpochMilliseconds(
    date.getTime(),
  ).toZonedDateTimeISO(offset)
  const value =
    mode === 'date'
      ? selectedDate.toPlainDate().toString()
      : mode === 'time'
        ? selectedDate.toPlainTime().toString({smallestUnit: 'minute'})
        : selectedDate.toPlainDateTime().toString({smallestUnit: 'minute'})

  return createElement('input', {
    type: mode === 'datetime' ? 'datetime-local' : mode,
    value,
    'aria-label': 'Datum en tijd in Amsterdam',
    onChange: (event: {target: {value: string}}) => {
      if (!event.target.value) return
      const enteredDate =
        mode === 'date'
          ? Temporal.PlainDate.from(event.target.value).toPlainDateTime(
              selectedDate.toPlainTime(),
            )
          : mode === 'time'
            ? selectedDate
                .toPlainDate()
                .toPlainDateTime(Temporal.PlainTime.from(event.target.value))
            : Temporal.PlainDateTime.from(event.target.value)

      onDateChange?.(
        new Date(enteredDate.toZonedDateTime(offset).epochMilliseconds),
      )
    },
  })
}

export default DatePicker
