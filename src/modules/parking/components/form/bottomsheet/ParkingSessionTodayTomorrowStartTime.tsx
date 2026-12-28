import {useCallback} from 'react'
import {useController} from 'react-hook-form'
import {RadioGroup} from '@/components/ui/forms/RadioGroup'
import {Track} from '@/components/ui/layout/Track'
import {ParkingStartSessionDatePicker} from '@/modules/parking/components/form/bottomsheet/ParkingStartSessionDatePicker'
import {useParkingSession} from '@/modules/parking/hooks/useParkingSession'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

type FieldValues = {
  endTime?: Temporal.ZonedDateTime
  startTime: Temporal.ZonedDateTime
}

export const ParkingSessionTodayTomorrowStartTime = () => {
  const {
    field: {value: startTime, onChange: onChangeStartTime},
  } = useController<FieldValues, 'startTime'>({
    name: 'startTime',
  })
  const {
    field: {value: endTime, onChange: onChangeEndTime},
  } = useController<FieldValues, 'endTime'>({
    name: 'endTime',
  })
  const {startTimeRef, userHasEditedStart} = useParkingSession()
  const getStartTimeIsToday = useCallback(
    (start: Temporal.ZonedDateTime) =>
      startTimeRef.current !== null &&
      compareDateTime(start, toZonedDateTime(startTimeRef.current), 'day') ===
        0,
    [startTimeRef],
  )

  return (
    <Track align="around">
      <RadioGroup
        onChange={value => {
          if (!startTime) {
            return
          }

          let tempStartTime = startTime

          if (value === 'Today' && !getStartTimeIsToday(tempStartTime)) {
            tempStartTime = addDateTime(tempStartTime, -1, 'day')
          }

          if (value === 'Tomorrow' && getStartTimeIsToday(tempStartTime)) {
            tempStartTime = addDateTime(tempStartTime, 1, 'day')
          }

          userHasEditedStart.current = true
          onChangeStartTime(tempStartTime)

          if (endTime) {
            const newEndTime = endTime.with({
              year: tempStartTime.year,
              month: tempStartTime.month,
              day: tempStartTime.day,
            })

            onChangeEndTime(newEndTime)
          }
        }}
        options={[
          {label: 'Vandaag', value: 'Today'},
          {label: 'Morgen', value: 'Tomorrow'},
        ]}
        testID="ParkingSessionTodayTomorrowStartTimeRadioGroup"
        value={getStartTimeIsToday(startTime) ? 'Today' : 'Tomorrow'}
      />
      {!!startTimeRef.current && !!startTime && (
        <ParkingStartSessionDatePicker
          date={startTime}
          minDate={startTimeRef.current}
          mode="time"
          onChange={newTime => {
            userHasEditedStart.current = true
            onChangeStartTime(newTime)
          }}
        />
      )}
    </Track>
  )
}
