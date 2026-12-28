import {useController, useFormContext} from 'react-hook-form'
import {View} from 'react-native'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {Title} from '@/components/ui/text/Title'
import {useKeyboardHeight} from '@/hooks/useKeyboardHeight'
import {ParkingSessionDateTime} from '@/modules/parking/components/form/bottomsheet/ParkingSessionDateTime'
import {ParkingSessionDurationTimePicker} from '@/modules/parking/components/form/bottomsheet/ParkingSessionDurationTimePicker'
import type {ParkingSessionFormValues} from '@/modules/parking/components/form/ParkingSessionFormProvider'
import {useCurrentParkingPermit} from '@/modules/parking/hooks/useCurrentParkingPermit'
import {useParkingAccount} from '@/modules/parking/slice'
import {ParkingPermitScope} from '@/modules/parking/types'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {maxDateTime} from '@/utils/datetime/maxDateTime'
import {endOfDay} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const ParkingSessionEndTimeBottomSheetContent = () => {
  const {watch} = useFormContext<ParkingSessionFormValues>()
  const {
    field: {value: endTime, onChange},
  } = useController<ParkingSessionFormValues, 'endTime'>({
    name: 'endTime',
  })
  const {close} = useBottomSheet()
  const {originalEndTime, startTime} = watch()

  const currentPermit = useCurrentParkingPermit()
  const parkingAccount = useParkingAccount()

  const {height: keyboardHeight, visible: keyboardVisible} = useKeyboardHeight()

  const {max_session_length_in_days} = currentPermit

  const minimumEndTime =
    parkingAccount?.scope === ParkingPermitScope.visitor
      ? maxDateTime(toZonedDateTime(), toZonedDateTime(originalEndTime))
      : startTime

  return (
    <Box grow>
      {max_session_length_in_days === 1 ? (
        <ParkingSessionDurationTimePicker
          currentPermit={currentPermit}
          minimumEndTime={minimumEndTime}
        />
      ) : (
        <>
          <Title
            level="h5"
            text="Kies eindtijd en datum"
            textAlign="center"
          />
          <ParkingSessionDateTime
            dateTime={endTime ?? startTime}
            maxDateTime={endOfDay(
              addDateTime(startTime, max_session_length_in_days, 'day'),
            )}
            minDateTime={minimumEndTime}
            setDateTime={onChange}
          />
        </>
      )}

      <Button
        label="Gereed"
        onPress={close}
        testID="ParkingSessionEndTimeBottomSheetContentDoneButton"
      />
      {!!keyboardVisible && <View style={{height: keyboardHeight}} />}
    </Box>
  )
}
