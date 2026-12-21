import {useController} from 'react-hook-form'
import {View} from 'react-native'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {Title} from '@/components/ui/text/Title'
import {useKeyboardHeight} from '@/hooks/useKeyboardHeight'
import {ParkingSessionDateTime} from '@/modules/parking/components/form/bottomsheet/ParkingSessionDateTime'
import {ParkingSessionTodayTomorrowStartTime} from '@/modules/parking/components/form/bottomsheet/ParkingSessionTodayTomorrowStartTime'
import {useCurrentParkingPermit} from '@/modules/parking/hooks/useCurrentParkingPermit'
import {useParkingSession} from '@/modules/parking/hooks/useParkingSession'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {endOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const ParkingSessionStartTimeBottomSheetContent = () => {
  const currentPermit = useCurrentParkingPermit()
  const {
    field: {value: startTime, onChange},
  } = useController<
    {
      startTime: Temporal.ZonedDateTime
    },
    'startTime'
  >({
    name: 'startTime',
  })
  const {startTimeRef, userHasEditedStart} = useParkingSession()
  const {close} = useBottomSheet()
  const {height: keyboardHeight, visible: keyboardVisible} = useKeyboardHeight()

  const {max_session_length_in_days} = currentPermit

  return (
    <Box grow>
      <Title
        level="h5"
        text={
          max_session_length_in_days === 1
            ? 'Kies starttijd'
            : 'Kies starttijd en datum'
        }
        textAlign="center"
      />
      {max_session_length_in_days === 1 ? (
        <ParkingSessionTodayTomorrowStartTime />
      ) : (
        <ParkingSessionDateTime
          dateTime={startTime}
          maxDateTime={endOfDay(
            addDateTime(toZonedDateTime(), max_session_length_in_days, 'day'),
          )}
          minDateTime={startTimeRef.current}
          setDateTime={newTime => {
            userHasEditedStart.current = true
            onChange(newTime)
          }}
        />
      )}
      <Button
        label="Gereed"
        onPress={close}
        testID="ParkingSessionStartTimeBottomSheetContentDoneButton"
      />
      {!!keyboardVisible && <View style={{height: keyboardHeight}} />}
    </Box>
  )
}
