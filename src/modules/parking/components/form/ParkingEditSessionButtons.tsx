import {useCallback} from 'react'
import {useFormContext} from 'react-hook-form'
import {Button} from '@/components/ui/buttons/Button'
import {Column} from '@/components/ui/layout/Column'
import {useOpenWebUrl} from '@/hooks/linking/useOpenWebUrl'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {alerts} from '@/modules/parking/alerts'
import type {ParkingSessionFormValues} from '@/modules/parking/components/form/ParkingSessionFormProvider'
import {useEditSessionMutation} from '@/modules/parking/service'
import {useParkingAccount} from '@/modules/parking/slice'
import {ParkingPermitScope} from '@/modules/parking/types'
import {useAlert} from '@/store/slices/alert'
import type {NonOptional} from '@/types/utils'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {serializeDateTime} from '@/utils/datetime/serializeDateTime'

type FieldValues = NonOptional<
  ParkingSessionFormValues,
  'report_code' | 'ps_right_id' | 'licensePlate'
>

export const ParkingEditSessionButtons = () => {
  const {handleSubmit, formState} = useFormContext<FieldValues>()
  const [editSession, {isLoading}] = useEditSessionMutation()

  const navigation = useNavigation()
  const openWebUrl = useOpenWebUrl()
  const {setAlert} = useAlert()
  const parkingAccount = useParkingAccount()

  const onSubmit = useCallback(
    ({
      startTime,
      endTime,
      report_code,
      ps_right_id,
      licensePlate: {vehicle_id},
    }: FieldValues) => {
      if (endTime && compareDateTime(startTime, endTime) < 0) {
        return editSession({
          parking_session: {
            report_code,
            ps_right_id,
            vehicle_id,
            end_date_time: serializeDateTime(endTime),
            start_date_time: serializeDateTime(startTime),
          },
          ...(parkingAccount?.scope === ParkingPermitScope.visitor
            ? {
                redirect: {
                  merchant_return_url:
                    'amsterdam://parking/adjust-session-and-increase-balance/return',
                },
                locale: 'nl',
              }
            : {}),
        })
          .unwrap()
          .then(
            result => {
              if (result.redirect_url) {
                openWebUrl(result.redirect_url)
              } else {
                setAlert(alerts.adjustSessionSuccess)
              }

              navigation.popToTop()
            },
            (error: {
              data?: {code?: string; detail?: string}
              status?: string
            }) => {
              if (error?.data?.code === 'SSP_SESSION_NOT_ACTIVE') {
                setAlert(alerts.inactiveSessionFailed)
              } else {
                setAlert(alerts.adjustSessionFailed)
              }
            },
          )
      }
    },
    [editSession, parkingAccount?.scope, navigation, openWebUrl, setAlert],
  )

  return (
    <Column gutter="md">
      <Button
        disabled={formState.isSubmitting || isLoading}
        isLoading={isLoading}
        label="Bevestig nieuwe eindtijd"
        onPress={handleSubmit(onSubmit)}
        testID="ParkingEditSessionButton"
        variant="primary"
      />
      <Button
        label="Annuleren"
        onPress={navigation.goBack}
        testID="ParkingCancelEditSessionButton"
        variant="secondary"
      />
    </Column>
  )
}
