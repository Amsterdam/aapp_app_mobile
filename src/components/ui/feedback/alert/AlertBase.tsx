import {StyleSheet, View} from 'react-native'
import {Pressable} from '@/components/ui/buttons/Pressable'
import {Box} from '@/components/ui/containers/Box'
import {SingleSelectable} from '@/components/ui/containers/SingleSelectable'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import type {AlertProps} from '@/components/ui/feedback/alert/Alert.types'
import {AlertNavigateButton} from '@/components/ui/feedback/alert/AlertNavigateButton'
import {Column} from '@/components/ui/layout/Column'
import {Row} from '@/components/ui/layout/Row'
import {Icon} from '@/components/ui/media/Icon'
import {SvgIconName} from '@/components/ui/media/svgIcons'
import {ExternalInlineLink} from '@/components/ui/text/ExternalInlineLink'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Title} from '@/components/ui/text/Title'
import {useAccessibilityFocus} from '@/hooks/accessibility/useAccessibilityFocus'
import {Theme} from '@/themes/themes'
import {SpacingTokens} from '@/themes/tokens/size'
import {useThemable} from '@/themes/useThemable'
import {Duration} from '@/types/duration'

type AlertBaseProps = {
  accessibilityLabel?: string
  inset?: keyof SpacingTokens
  onClose?: () => void
} & AlertProps

/**
 * Display alert messages to the user without being able to dismiss.
 */
export const AlertBase = ({
  accessibilityLabel,
  children,
  hasCloseIcon = false,
  inset = 'no',
  testID,
  hasIcon = false,
  text,
  navigateTo,
  externalLink,
  title,
  onClose,
  variant = AlertVariant.information,
}: AlertBaseProps) => {
  const setAccessibilityFocus = useAccessibilityFocus(Duration.long)
  const iconName = alertVariantIcon[variant]
  const styles = useThemable(createStyles(variant, hasIcon))

  const hasContent = !!text || !!title || !!children

  if (!hasContent) {
    return null
  }

  return (
    <Box inset={inset}>
      <View
        ref={setAccessibilityFocus}
        style={styles.outerContainer}
        testID={testID}>
        {!!hasIcon && (
          <View style={[styles.iconWrapper, styles.variantBackground]}>
            <Icon
              color="inverse"
              isFilled
              name={iconName}
              size="lg"
              testID={`${testID}Icon`}
            />
          </View>
        )}
        <View style={styles.innerContainer}>
          {children ?? (
            <Row
              align="between"
              valign="start">
              <SingleSelectable
                accessibilityLabel={accessibilityLabel}
                accessibilityLanguage="nl-NL"
                accessibilityRole="alert"
                accessible>
                <Column
                  gutter="sm"
                  shrink={1}>
                  {!!title && (
                    <Title
                      accessible={false}
                      level="h5"
                      text={title}
                    />
                  )}
                  {!!text && typeof text === 'string' ? (
                    <Paragraph accessible={false}>{text}</Paragraph>
                  ) : (
                    text
                  )}
                </Column>
              </SingleSelectable>
            </Row>
          )}

          {!!navigateTo && (
            <AlertNavigateButton
              {...navigateTo}
              testID={testID}
            />
          )}
          {!!externalLink && (
            <ExternalInlineLink
              {...externalLink}
              testID="AlertExternalLink">
              {externalLink.label}
            </ExternalInlineLink>
          )}
        </View>
        {!!hasCloseIcon && (
          <Column>
            <Pressable
              accessibilityElementsHidden={!onClose}
              accessibilityHint="Dubbeltik om deze melding te sluiten."
              accessibilityLabel="Sluit melding"
              accessible={!!onClose}
              focusable={!!onClose}
              importantForAccessibility={
                onClose ? 'yes' : 'no-hide-descendants'
              }
              onPress={onClose}
              pointerEvents={onClose ? 'auto' : 'none'}
              style={styles.iconWrapper}
              testID={`${testID}CloseButton`}
              variant="transparent">
              <Icon
                name="close"
                size="ml"
                testID={`${testID}CloseIcon`}
              />
            </Pressable>
          </Column>
        )}
      </View>
    </Box>
  )
}

const alertVariantIcon: Record<AlertVariant, SvgIconName> = {
  [AlertVariant.information]: 'info',
  [AlertVariant.negative]: 'error',
  [AlertVariant.positive]: 'success',
  [AlertVariant.warning]: 'warning',
}

const createStyles =
  (variant: AlertVariant, hasIcon: boolean) =>
  ({color, size, border}: Theme) =>
    StyleSheet.create({
      iconWrapper: {
        paddingHorizontal: size.spacing.smd,
        paddingVertical: size.spacing.md,
      },
      variantBackground: {
        backgroundColor: color.alert[variant].border,
      },
      outerContainer: {
        backgroundColor: color.alert[variant].background,
        borderWidth: border.width.xl,
        borderLeftWidth: hasIcon ? 0 : undefined,
        borderColor: color.alert[variant].border,
        flexDirection: 'row',
      },
      innerContainer: {
        paddingHorizontal: size.spacing.lg,
        paddingVertical: size.spacing.md,
        gap: size.spacing.sm,
        flex: 1,
      },
    })
