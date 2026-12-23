import {LayoutAnimation} from 'react-native'
import {Pressable} from '@/components/ui/buttons/Pressable'
import {AlertBase} from '@/components/ui/feedback/alert/AlertBase'
import {useIsReduceMotionEnabled} from '@/hooks/accessibility/useIsReduceMotionEnabled'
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
  const isReduceMotionEnabled = useIsReduceMotionEnabled()
  const isDismissed = useSelector(selectIsAutomaticLogoutAlertDismissed)
  const alert = alerts.automaticLogoutInfo

  const onPress = () => {
    if (!isReduceMotionEnabled) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
    }

    if (alert.testID === 'CityPassAutomaticLogoutAlert') {
      dispatch(setIsAutomaticLogoutAlertDismissed(true))
    }
  }

  if (isDismissed || !shouldShowAlert()) {
    return null
  }

  return (
    <Pressable
      onPress={onPress}
      testID="CityPassAutomaticLogoutAlertButton"
      variant="transparent">
      <AlertBase
        {...alert}
        inset="md"
      />
    </Pressable>
  )
}
