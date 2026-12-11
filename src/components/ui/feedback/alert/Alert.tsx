import {useCallback, type ComponentProps} from 'react'
import {LayoutAnimation} from 'react-native'
import {Pressable} from '@/components/ui/buttons/Pressable'
import {Box} from '@/components/ui/containers/Box'
import {
  // oxlint-disable-next-line no-restricted-imports
  AlertBase,
} from '@/components/ui/feedback/alert/AlertBase'
import {useIsReduceMotionEnabled} from '@/hooks/accessibility/useIsReduceMotionEnabled'
import {getAccessibleLabel} from '@/utils/accessibility/getAccessibleLabel'

export type AlertProps = Omit<ComponentProps<typeof AlertBase>, 'hasCloseIcon'>

export const Alert = ({
  onClose,
  accessibilityLabel,
  inset = 'no',
  ...alert
}: AlertProps) => {
  const {externalLink, navigateTo} = alert
  const isReduceMotionEnabled = useIsReduceMotionEnabled()

  const resolvedAccessibilityLabel = getAccessibleLabel({
    accessibilityLabel,
    children: alert.children ?? (
      <>
        {alert.title}
        {alert.text}
      </>
    ),
  })

  const handleOnClose = useCallback(() => {
    if (!onClose) {
      return
    }

    if (!isReduceMotionEnabled) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
    }

    onClose?.()
  }, [onClose, isReduceMotionEnabled])

  if (externalLink || navigateTo) {
    return (
      <AlertBase
        {...alert}
        accessibilityLabel={resolvedAccessibilityLabel}
        hasCloseIcon={!!onClose}
        inset={inset}
        onClose={handleOnClose}
      />
    )
  }

  if (!onClose) {
    return (
      <AlertBase
        {...alert}
        accessibilityLabel={resolvedAccessibilityLabel}
        hasCloseIcon={false}
        inset={inset}
      />
    )
  }

  return (
    <Box inset={inset}>
      <Pressable
        accessibilityHint="Dubbeltik om deze melding te sluiten."
        accessibilityLabel={resolvedAccessibilityLabel}
        onPress={handleOnClose}
        testID={`${alert.testID}ContainerButton`}
        variant="transparent">
        <AlertBase
          {...alert}
          hasCloseIcon
          inset="no"
        />
      </Pressable>
    </Box>
  )
}
