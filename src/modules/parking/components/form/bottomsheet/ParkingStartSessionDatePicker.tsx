import {DatePicker} from '@/components/ui/forms/DatePicker'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {roundDownToMinutes} from '@/utils/datetime/roundDownToMinutes'
import {startOfDay} from '@/utils/datetime/temporal'

type Props = {
  date: Temporal.ZonedDateTime
  maxDate?: Temporal.ZonedDateTime
  minDate: Temporal.ZonedDateTime
  mode: 'date' | 'time' | 'datetime'
  onChange: (date: Temporal.ZonedDateTime) => void
}

export const ParkingStartSessionDatePicker = ({
  maxDate,
  minDate,
  date,
  onChange,
  mode,
}: Props) => (
  <DatePicker
    date={new Date(date.epochMilliseconds)}
    maximumDate={maxDate ? new Date(maxDate.epochMilliseconds) : undefined}
    minimumDate={
      mode === 'time'
        ? new Date(roundDownToMinutes(minDate).epochMilliseconds)
        : new Date(startOfDay(minDate).epochMilliseconds)
    }
    mode={mode}
    onChange={newDate => {
      if (compareDateTime(newDate, minDate) < 0) {
        onChange(minDate)

        return
      }

      onChange(newDate)
    }}
    theme="light"
  />
)
