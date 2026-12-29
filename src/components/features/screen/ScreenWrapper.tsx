import {StyleProp, ViewStyle} from 'react-native'
import {KeyboardAvoidingView} from 'react-native-keyboard-controller'
import {ScreenProps} from '@/components/features/screen/Screen'
import {ScreenScrollableWrapper} from '@/components/features/screen/ScreenScrollableWrapper'
import {useIsScreenScrollDisabled} from '@/hooks/useScreenScrollDisable'

export type ScreenWrapperProps = Pick<
  ScreenProps,
  'children' | 'keyboardAware' | 'scroll' | 'trackScroll' | 'ref'
> & {
  scrollViewContentStyle: StyleProp<ViewStyle>
  scrollViewStyle: StyleProp<ViewStyle>
}

export const ScreenWrapper = ({
  children,
  keyboardAware = false,
  scrollViewStyle,
  scrollViewContentStyle,
  scroll = true,
  trackScroll,
  ref,
}: ScreenWrapperProps) => {
  const isScrollDisabled = useIsScreenScrollDisabled()

  if (scroll && !isScrollDisabled) {
    return (
      <ScreenScrollableWrapper
        keyboardAware={keyboardAware}
        ref={ref}
        scrollViewContentStyle={scrollViewContentStyle}
        scrollViewStyle={scrollViewStyle}
        trackScroll={trackScroll}>
        {children}
      </ScreenScrollableWrapper>
    )
  }

  if (keyboardAware) {
    return (
      <KeyboardAvoidingView behavior="padding">{children}</KeyboardAvoidingView>
    )
  }

  return <>{children}</>
}
