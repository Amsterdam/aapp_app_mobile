import {Column} from '@/components/ui/layout/Column'
import {Tabs} from '@/components/ui/Tabs' // Updated import
import {ParkingStartSessionDatePicker} from '@/modules/parking/components/form/bottomsheet/ParkingStartSessionDatePicker'
import {formatDateToDisplay} from '@/utils/datetime/formatDateToDisplay'
import {formatTimeToDisplay} from '@/utils/datetime/formatTimeToDisplay'

type Props = {
  dateTime: Temporal.ZonedDateTime | null
  maxDateTime?: Temporal.ZonedDateTime
  minDateTime?: Temporal.ZonedDateTime | null
  setDateTime: (time: Temporal.ZonedDateTime) => void
}

export const ParkingSessionDateTime = ({
  dateTime,
  setDateTime,
  maxDateTime,
  minDateTime,
}: Props) => {
  if (!dateTime) {
    return null
  }

  return (
    <Column grow={1}>
      <Tabs testID="ParkingSessionDateTimeTabs">
        <Tabs.Tab
          label={formatTimeToDisplay(dateTime, {
            hoursLabelShort: true,
            includeHoursLabel: true,
          })}>
          <ParkingStartSessionDatePicker
            date={dateTime}
            maxDate={maxDateTime}
            minDate={minDateTime ?? dateTime}
            mode="time"
            onChange={newDateTime => {
              setDateTime(newDateTime)
            }}
          />
        </Tabs.Tab>
        <Tabs.Tab label={formatDateToDisplay(dateTime, {todayAsDate: false})}>
          <ParkingStartSessionDatePicker
            date={dateTime}
            maxDate={maxDateTime?.with({
              hour: dateTime.hour,
              minute: dateTime.minute,
              second: dateTime.second,
            })}
            minDate={minDateTime ?? dateTime}
            mode="date"
            onChange={newDateTime => {
              setDateTime(newDateTime)
            }}
          />
        </Tabs.Tab>
      </Tabs>
    </Column>
  )
}
