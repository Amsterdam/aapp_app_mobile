import {useState} from 'react'
import {Alert, type AlertProps} from '@/components/ui/feedback/alert/Alert'
import {useBlurEffect} from '@/hooks/navigation/useBlurEffect'
import {isEmptyObject} from '@/utils/object'

type Props = Omit<AlertProps, 'inset'>

/**
 * Inline alert that can be dismissed by the user.
 */
export const AlertInline = (alert: Props) => {
  const [isVisible, setIsVisible] = useState(true)
  const {hasIcon = true} = alert

  useBlurEffect(() => setIsVisible(false))

  if (isEmptyObject(alert)) {
    return null
  }

  if (!isVisible) {
    return null
  }

  return (
    <Alert
      onClose={() => setIsVisible(false)}
      {...alert}
      hasIcon={hasIcon}
    />
  )
}
