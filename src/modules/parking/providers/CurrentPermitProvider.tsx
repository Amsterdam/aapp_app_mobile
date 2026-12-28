import {useMemo, type ReactNode} from 'react'
import {navigationRef} from '@/app/navigation/navigationRef'
import {Screen} from '@/components/features/screen/Screen'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {Column} from '@/components/ui/layout/Column'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {useStore} from '@/hooks/redux/useStore'
import {useGetCurrentParkingPermit} from '@/modules/parking/hooks/useGetCurrentParkingPermit'
import {CurrentPermitContext} from '@/modules/parking/providers/CurrentPermit.context'
import {logout} from '@/modules/parking/utils/logout'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

type Props = {
  children: ReactNode
}

export const CurrentPermitProvider = ({children}: Props) => {
  const dispatch = useDispatch()
  const store = useStore()
  const {currentPermit, isLoading, refetch} = useGetCurrentParkingPermit()
  const {headerShown = true} = (navigationRef.current?.getCurrentOptions() ??
    {}) as {headerShown?: boolean}

  const onPressLogout = () => {
    void logout(dispatch, store.getState())
  }

  const isPermitStartedAtInFuture = useMemo(() => {
    if (!currentPermit) {
      return false
    }

    return (
      currentPermit.max_session_length_in_days === 1 &&
      !!currentPermit.started_at &&
      compareDateTime(
        toZonedDateTime(currentPermit.started_at),
        addDateTime(toZonedDateTime(), 1, 'day'),
        'day',
      ) > 0
    )
  }, [currentPermit])

  if (isLoading) {
    return (
      <Screen
        bottomSheet={!headerShown}
        testID="ParkingCurrentPermitProviderScreen">
        <PleaseWait
          showFeedback
          testID="ParkingCurrentPermitProviderPleaseWait"
        />
      </Screen>
    )
  }

  if (!currentPermit) {
    return (
      <Screen
        bottomSheet={!headerShown}
        testID="ParkingCurrentPermitProviderScreen">
        <Box>
          <Column gutter="lg">
            <SomethingWentWrong
              retryFn={refetch}
              testID="ParkingCurrentPermitProviderSomethingWentWrong"
              text="U heeft momenteel geen parkeervergunningen."
              title="Helaas"
            />
            <Button
              label="Uitloggen"
              onPress={onPressLogout}
              testID="ParkingCurrentPermitProviderSomethingWentWrongLogoutButton"
            />
          </Column>
        </Box>
      </Screen>
    )
  }

  return (
    <CurrentPermitContext value={{...currentPermit, isPermitStartedAtInFuture}}>
      {children}
    </CurrentPermitContext>
  )
}
