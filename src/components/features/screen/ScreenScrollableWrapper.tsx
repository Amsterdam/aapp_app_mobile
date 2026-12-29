import {useCallback} from 'react'
import {ScrollView} from 'react-native'
import {KeyboardAwareScrollView} from 'react-native-keyboard-controller'
import type {KeyboardAwareScrollViewRef} from 'react-native-keyboard-controller'
import {selectSeenTips} from '@/components/features/product-tour/slice'
import {
  KeyboardAwareTrackScrollView,
  TrackScrollView,
} from '@/components/features/product-tour/withTrackScroll'
import {ScreenWrapperProps} from '@/components/features/screen/ScreenWrapper'
import {useSelector} from '@/hooks/redux/useSelector'
import {useTheme} from '@/themes/useTheme'

export const ScreenScrollableWrapper = ({
  children,
  keyboardAware,
  scrollViewStyle,
  scrollViewContentStyle,
  trackScroll,
  ref,
}: ScreenWrapperProps) => {
  const seenTips = useSelector(selectSeenTips)
  const hasUnseenTips = trackScroll?.some(t => seenTips.includes(t))
  const {size} = useTheme()
  const setKeyboardAwareScrollViewRef = useCallback(
    (scrollView: KeyboardAwareScrollViewRef | null) => {
      if (typeof ref === 'function') {
        ref(scrollView)
      } else if (ref) {
        ref.current = scrollView
      }
    },
    [ref],
  )

  if (keyboardAware) {
    const CustomKeyboardAwareScrollView = hasUnseenTips
      ? KeyboardAwareTrackScrollView
      : KeyboardAwareScrollView

    return (
      <CustomKeyboardAwareScrollView
        bottomOffset={size.spacing.lg}
        contentContainerStyle={scrollViewContentStyle}
        keyboardShouldPersistTaps="handled"
        ref={setKeyboardAwareScrollViewRef}
        style={scrollViewStyle}>
        {children}
      </CustomKeyboardAwareScrollView>
    )
  }

  const CustomScrollView = hasUnseenTips ? TrackScrollView : ScrollView

  return (
    <CustomScrollView
      contentContainerStyle={scrollViewContentStyle}
      keyboardShouldPersistTaps="handled"
      ref={ref}
      style={scrollViewStyle}>
      {children}
    </CustomScrollView>
  )
}
