import {useState} from 'react'
import {Alert, type AlertProps} from '@/components/ui/feedback/alert/Alert'
import {useBlurEffect} from '@/hooks/navigation/useBlurEffect'
import {isEmptyObject} from '@/utils/object'

type Props = Omit<AlertProps, 'inset'>

/**
 * Inline alert that can be dismissed by the user.
 */
export const AlertInline = ({hasIcon = true, ...alert}: Props) => {
  const [isVisible, setIsVisible] = useState(true)

  useBlurEffect(() => setIsVisible(false))

  if (isEmptyObject({hasIcon, ...alert})) {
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
