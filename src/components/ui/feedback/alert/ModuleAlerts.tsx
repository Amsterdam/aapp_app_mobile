import {useCallback, useState} from 'react'
import {Pressable} from '@/components/ui/buttons/Pressable'
import {Box} from '@/components/ui/containers/Box'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {AlertBase} from '@/components/ui/feedback/alert/AlertBase'
import {Column} from '@/components/ui/layout/Column'
import type {ModuleSlug} from '@/modules/generated/slugs.generated'
import {ModuleAlertType} from '@/modules/types'
import {useAlert} from '@/store/slices/alert'
import {
  useModuleAlerts,
  type ModuleAlertWithId,
} from '@/store/slices/moduleAlerts'
import {getAccessibleLabel} from '@/utils/accessibility/getAccessibleLabel'

type Props = {
  /**
   * Used for setting a proper spacing between module alerts and default alerts
   */
  hasStickyAlert?: boolean
  moduleSlug: ModuleSlug
}

export const ModuleAlerts = ({moduleSlug, hasStickyAlert}: Props) => {
  const {moduleAlerts, dismissAlert} = useModuleAlerts(moduleSlug)
  const {alert: defaultAlert} = useAlert()
  const [temporarilyHiddenAlerts, setTemporarilyHiddenAlerts] = useState<
    Array<ModuleAlertWithId['id']>
  >([])

  const visibleAlerts = moduleAlerts.filter(
    alert => !temporarilyHiddenAlerts.includes(alert.id),
  )

  const handleDismissAlert = useCallback(
    (alert: ModuleAlertWithId) => {
      if (alert.type === ModuleAlertType.info) {
        dismissAlert(alert)
      } else {
        setTemporarilyHiddenAlerts(alertIds => [...alertIds, alert.id])
      }
    },
    [dismissAlert],
  )

  if (!visibleAlerts.length) {
    return null
  }

  const isDefaultALertVisible = defaultAlert && hasStickyAlert

  return (
    <Box
      insetBottom="md"
      insetHorizontal="md"
      insetTop={isDefaultALertVisible ? 'no' : 'md'}>
      <Column gutter="md">
        {visibleAlerts.map(alert => (
          <ModuleAlert
            alert={alert}
            key={alert.id}
            onDismiss={handleDismissAlert}
          />
        ))}
      </Column>
    </Box>
  )
}

const mapModuleAlertTypeToVariant: Record<ModuleAlertType, AlertVariant> = {
  [ModuleAlertType.info]: AlertVariant.information,
  [ModuleAlertType.error]: AlertVariant.negative,
  [ModuleAlertType.warning]: AlertVariant.warning,
}

type ModuleAlertProps = {
  alert: ModuleAlertWithId
  onDismiss: (alert: ModuleAlertWithId) => void
}

const ModuleAlert = ({alert, onDismiss}: ModuleAlertProps) => {
  const {type, body, title, url, urlLabel: label} = alert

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
      onPress={() => onDismiss(alert)}
      testID="ModuleAlertButton"
      variant="transparent">
      <AlertBase
        externalLink={url && label ? {url, label} : undefined}
        hasCloseIcon
        hasIcon
        testID="ModuleAlert"
        text={body}
        title={title}
        variant={mapModuleAlertTypeToVariant[type]}
      />
    </Pressable>
  )
}
