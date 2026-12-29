import {Box} from '@/components/ui/containers/Box'
import {Alert, type AlertProps} from '@/components/ui/feedback/alert/Alert'
import {useBlurEffect} from '@/hooks/navigation/useBlurEffect'
import {useAlert} from '@/store/slices/alert'
import {isEmptyObject} from '@/utils/object'

type Props = Pick<AlertProps, 'inset'>

/**
 * Alert that is used inside the Screen component to render an Alert at the top of the screen.
 * Used in combination with `hasStickyAlert` prop inside the `ScreenBase` component.
 */
export const AlertTopOfScreen = ({inset = 'md'}: Props) => {
  const {resetAlert, alert} = useAlert()

  useBlurEffect(resetAlert)

  if (isEmptyObject(alert)) {
    return null
  }

  return (
    <Box inset={inset}>
      <Alert
        {...alert}
        hasIcon
        onClose={resetAlert}
      />
    </Box>
  )
}
