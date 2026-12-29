import {useFormContext} from 'react-hook-form'
import {Alert} from '@/components/ui/feedback/alert/Alert'
import {alerts} from '@/modules/parking/alerts'

export const ParkingMaxSessionsWarning = () => {
  const {
    formState: {errors},
  } = useFormContext()

  return (
    errors.root?.serverError?.message === 'SSP_MAX_SESSIONS_REACHED' ||
    (errors?.root?.serverError?.message === 'SSP_OVERBOOKED_TIME_SLOT' && (
      <Alert {...alerts.maximumSessionsWarning} />
    ))
  )
}
