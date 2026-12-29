import {Alert} from '@/components/ui/feedback/alert/Alert'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {useSelector} from '@/hooks/redux/useSelector'
import {alerts} from '@/modules/city-pass/alerts'
import {
  selectIsAutomaticLogoutAlertDismissed,
  setIsAutomaticLogoutAlertDismissed,
} from '@/modules/city-pass/slice'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {diffDays} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const getNextLogoutDate = () => {
  const now = toZonedDateTime()
  const logoutDate = now.with({month: 8, day: 1}).startOfDay()

  return compareDateTime(now, logoutDate) > 0
    ? logoutDate.add({years: 1})
    : logoutDate
}

const SHOW_ALERT_DAYS_BEFORE = 21

const shouldShowAlert = () => {
  const now = toZonedDateTime()
  const logoutDate = getNextLogoutDate()
  const diff = diffDays(now, logoutDate, 'trunc')

  return diff <= SHOW_ALERT_DAYS_BEFORE && diff > 0
}

export const AutomaticLogoutAlert = () => {
  const dispatch = useDispatch()
  const isDismissed = useSelector(selectIsAutomaticLogoutAlertDismissed)
  const alert = alerts.automaticLogoutInfo

  const onPress = () => {
    dispatch(setIsAutomaticLogoutAlertDismissed(true))
  }

  if (isDismissed || !shouldShowAlert()) {
    return null
  }

  return (
    <Alert
      {...alert}
      inset="md"
      onClose={onPress}
    />
  )
}
