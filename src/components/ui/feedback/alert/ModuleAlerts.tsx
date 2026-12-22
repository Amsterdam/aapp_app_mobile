import {useCallback, useState} from 'react'
import {Box} from '@/components/ui/containers/Box'
import {Alert} from '@/components/ui/feedback/alert/Alert'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {Column} from '@/components/ui/layout/Column'
import type {ModuleSlug} from '@/modules/generated/slugs.generated'
import {
  ModuleAlertType,
  type ModuleAlert as TModuleAlert,
} from '@/modules/types'
import {useAlert} from '@/store/slices/alert'
import {useModuleAlerts} from '@/store/slices/moduleAlerts'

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
    Array<TModuleAlert['id']>
  >([])

  const visibleAlerts = moduleAlerts.filter(
    alert => !temporarilyHiddenAlerts.includes(alert.id),
  )

  const handleDismissAlert = useCallback(
    (alert: TModuleAlert) => {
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

  const isDefaultAlertVisible = defaultAlert && hasStickyAlert

  return (
    <Box
      insetBottom="md"
      insetHorizontal="md"
      insetTop={isDefaultAlertVisible ? 'no' : 'md'}>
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
  alert: TModuleAlert
  onDismiss: (alert: TModuleAlert) => void
}

const ModuleAlert = ({alert, onDismiss}: ModuleAlertProps) => {
  const {type, body, title, url, urlLabel: label} = alert

  return (
    <Alert
      externalLink={url && label ? {url, label} : undefined}
      hasIcon
      onClose={() => onDismiss(alert)}
      testID="ModuleAlert"
      text={body}
      title={title}
      variant={mapModuleAlertTypeToVariant[type]}
    />
  )
}
