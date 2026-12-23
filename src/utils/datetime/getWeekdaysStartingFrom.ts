export const getWeekdaysStartingFrom = (startIndex = 0, min = false) => {
  const firstDayOfWeek = Temporal.PlainDate.from('2024-01-07')
  const weekdays = Array.from({length: 7}, (_, dayOffset) =>
    firstDayOfWeek.add({days: dayOffset}).toLocaleString('nl-NL', {
      timeZone: 'Europe/Amsterdam',
      weekday: min ? 'short' : 'long',
    }),
  )

  return [...weekdays.slice(startIndex), ...weekdays.slice(0, startIndex)]
}
