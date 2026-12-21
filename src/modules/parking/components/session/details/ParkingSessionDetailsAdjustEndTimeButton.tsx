import {useCallback} from 'react'
import {Button} from '@/components/ui/buttons/Button'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {ParkingRouteName} from '@/modules/parking/routes'
import {ParkingSession} from '@/modules/parking/types'
import {compareDateTime} from '@/utils/datetime/compareDateTime'

type Props = {
  parkingSession: ParkingSession
}

export const ParkingSessionDetailsAdjustEndTimeButton = ({
  parkingSession,
}: Props) => {
  const {navigate} = useNavigation()
  const onPressAdjustEndTime = useCallback(() => {
    navigate(ParkingRouteName.editSession, {parkingSession})
  }, [navigate, parkingSession])

  return (
    <Button
      label={
        compareDateTime(parkingSession.start_date_time) > 0
          ? 'Aanpassen'
          : 'Eindtijd aanpassen'
      }
      onPress={onPressAdjustEndTime}
      testID="ParkingSessionDetailsAdjustEndTimeButton"
      variant="secondary"
    />
  )
}
