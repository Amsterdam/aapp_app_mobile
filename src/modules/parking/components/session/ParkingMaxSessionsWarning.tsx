import {useFormContext} from 'react-hook-form'
import {AlertBase} from '@/components/ui/feedback/alert/AlertBase'
import {alerts} from '@/modules/parking/alerts'

export const ParkingMaxSessionsWarning = () => {
  const {
    formState: {errors},
  } = useFormContext()

  return (
    errors.root?.serverError?.message === 'SSP_MAX_SESSIONS_REACHED' ||
    (errors?.root?.serverError?.message === 'SSP_OVERBOOKED_TIME_SLOT' && (
      <AlertBase {...alerts.maximumSessionsWarning} />
    ))
  )
}
