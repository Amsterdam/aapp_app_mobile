# Dates and times

The app uses Amsterdam as its business time zone, regardless of the device's
location or time-zone setting. Temporal provides date and time handling, with a
polyfill for runtimes without native support.

## Business rules

- Display business dates and times in `Europe/Amsterdam`.
- Interpret user-entered dates and clock times as Amsterdam values. Selecting
  15:00 must remain 15:00 in Amsterdam, including when the selected date has a
  different summer or winter offset from today.
- Interpret API timestamps with an explicit offset as instants and display them
  in Amsterdam. Interpret offset-free API date-times as Amsterdam clock readings.
- Keep calendar-only dates independent of device time zones. Add a time and zone
  only when an operation needs an actual instant.
- Send date-times with the Amsterdam offset applicable to the selected date.
  Keep date-only and offset-free fields in the format required by their endpoint.
- Distinguish calendar days from elapsed hours. Across a clock change, tomorrow
  at the same clock time is not necessarily 24 hours later.
- Reject unavailable or ambiguous user-entered times during clock changes and
  ask the user to choose another time.

## Architectural decisions

- Date values are immutable Temporal values. Native `Date` objects are used only
  at integration boundaries that require them.
- Shared parsing and formatting policies preserve the app's Dutch date and time
  presentation and supported legacy date formats without device-local parsing.
- Calendar dates, clock times, and business timestamps have separate parsing
  contracts. Calendar-only values do not gain a clock time or zone;
  timestamp comparisons preserve clock times and use Amsterdam instants.
- Invalid dates are surfaced as errors or logged when an existing optional-input
  contract deliberately returns an empty result.
- The device's time-zone setting may still be inspected to warn about clock
  differences, but it does not determine business-date display or interpretation.
