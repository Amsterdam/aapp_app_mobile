import {useCallback, useState} from 'react'
import {Pressable} from '@/components/ui/buttons/Pressable'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {AlertBase} from '@/components/ui/feedback/alert/AlertBase'
import {Column} from '@/components/ui/layout/Column'
import type {ModuleSlug} from '@/modules/generated/slugs.generated'
import {
  useModuleAlerts,
  type ModuleAlertWithId,
} from '@/store/slices/moduleAlerts'
import {getAccessibleLabel} from '@/utils/accessibility/getAccessibleLabel'

type Props = {moduleSlug: ModuleSlug}

export const ModuleAlerts = ({moduleSlug}: Props) => {
  const {moduleAlerts, dismissAlert} = useModuleAlerts(moduleSlug)

  if (!moduleAlerts.length) {
    return null
  }

  return (
    <Column>
      {moduleAlerts.map(alert => (
        <ModuleAlert
          alert={alert}
          dismissAlert={dismissAlert}
          key={alert.id}
        />
      ))}
    </Column>
  )
}

type ModuleAlertProps = {
  alert: ModuleAlertWithId
  dismissAlert: ReturnType<typeof useModuleAlerts>['dismissAlert']
}

const ModuleAlert = ({alert, dismissAlert}: ModuleAlertProps) => {
  const [isVisible, setIsVisible] = useState(true)

  const {type, body, title, url, urlLabel: label} = alert

  const onPress = useCallback(() => {
    if (alert.type === AlertVariant.information) {
      // Never show again
      dismissAlert(alert)
    } else {
      // Hide temporarily
      setIsVisible(false)
    }
  }, [alert, dismissAlert, setIsVisible])

  if (alert.type === AlertVariant.warning && !isVisible) {
    return null
  }

  return (
    <Pressable
      accessibilityHint="Tik om deze melding te sluiten."
      accessibilityLabel={getAccessibleLabel({
        children: (
          <>
            {title}
            {body}
          </>
        ),
      })}
      onPress={onPress}
      testID="ModuleAlertButton"
      variant="transparent">
      <AlertBase
        externalLink={url && label ? {url, label} : undefined}
        hasCloseIcon
        hasIcon
        inset="md"
        testID="ModuleAlert"
        text={body}
        title={title}
        variant={type}
      />
    </Pressable>
  )
}
