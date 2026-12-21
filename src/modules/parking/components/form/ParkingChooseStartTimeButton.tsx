import {useCallback, useEffect} from 'react'
import {useFormContext} from 'react-hook-form'
import {SelectButtonControlled} from '@/components/ui/forms/SelectButtonControlled'
import {Column} from '@/components/ui/layout/Column'
import {useInterval} from '@/hooks/useInterval'
import {useTimeDifference} from '@/hooks/useTimeDifference'
import type {ParkingSessionFormValues} from '@/modules/parking/components/form/ParkingSessionFormProvider'
import {TimeDifferenceNotice} from '@/modules/parking/components/TimeDifferenceNotice'
import {ParkingSessionBottomSheetVariant} from '@/modules/parking/constants'
import {useCurrentParkingPermit} from '@/modules/parking/hooks/useCurrentParkingPermit'
import {useParkingSession} from '@/modules/parking/hooks/useParkingSession'
import {getPermitStartDateString} from '@/modules/parking/utils/getPermitStartDateString'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatDateTimeToDisplay} from '@/utils/datetime/formatDateTimeToDisplay'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withDateField} from '@/utils/datetime/withDateField'

export const ParkingChooseStartTimeButton = () => {
  const {setValue, watch} = useFormContext<ParkingSessionFormValues>()
  const {endTime, originalEndTime, startTime: startTimeField} = watch()
  const {startTimeRef, userHasEditedStart} = useParkingSession()
  const {started_at} = useCurrentParkingPermit()

  const {isSameTime, serverNow, isLoading} = useTimeDifference()

  const checkStartTime = useCallback(() => {
    if (isLoading) {
      return
    }

    if (!isSameTime && serverNow) {
      if (
        !userHasEditedStart.current ||
        compareDateTime(startTimeField, serverNow) < 0
      ) {
        setValue('startTime', serverNow)

        if (!startTimeRef.current) {
          startTimeRef.current = serverNow
        }
      }

      return
    }

    const now = withDateField(toZonedDateTime(), 'second', 0)

    startTimeRef.current ??= now

    if (!originalEndTime && compareDateTime(now, startTimeField) > 0) {
      setValue('startTime', now)
      startTimeRef.current = now
    }
  }, [
    isSameTime,
    originalEndTime,
    serverNow,
    isLoading,
    setValue,
    startTimeField,
    startTimeRef,
    userHasEditedStart,
  ])

  useEffect(() => {
    checkStartTime()
  }, [endTime, checkStartTime])

  useInterval(checkStartTime, 5000)

  return (
    <Column gutter="md">
      <TimeDifferenceNotice />
      <SelectButtonControlled<ParkingSessionFormValues, 'startTime'>
        bottomSheetVariant={ParkingSessionBottomSheetVariant.startTime}
        icon={{name: 'clock', size: 'lgx'}}
        name="startTime"
        rules={{
          required: 'Kies een starttijd',
          validate: startTime => {
            if (
              started_at &&
              compareDateTime(startTime, toZonedDateTime(started_at)) < 0
            ) {
              return getPermitStartDateString(started_at)
            }

            const currentTime = !isSameTime
              ? serverNow
              : withDateField(toZonedDateTime(), 'second', 0)

            if (compareDateTime(startTime, currentTime, 'minute') < 0) {
              return 'Starttijd mag niet in het verleden liggen'
            }

            if (!endTime) {
              return true
            }
          },
        }}
        testID="ParkingChooseStartTimeButton"
        text={startTime => formatDateTimeToDisplay(startTime, false, serverNow)}
        title="Starttijd"
      />
    </Column>
  )
}
