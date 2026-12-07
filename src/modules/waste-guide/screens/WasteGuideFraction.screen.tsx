import {useIsFocused} from '@react-navigation/native'
import {useEffect, useLayoutEffect} from 'react'
import {NavigationProps} from '@/app/navigation/types'
import {Screen} from '@/components/features/screen/Screen'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {Column} from '@/components/ui/layout/Column'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {Survey} from '@/modules/survey/exports/Survey'
import {Fraction} from '@/modules/waste-guide/components/Fraction'
import {useGetWasteGuide} from '@/modules/waste-guide/hooks/useGetWasteGuide'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'

type Props = NavigationProps<WasteGuideRouteName.wasteGuideFraction>

export const WasteGuideFractionScreen = ({navigation, route}: Props) => {
  const {fractionCode} = route.params
  const isFocused = useIsFocused()
  const {wasteGuide, hasValidAddress, isLoading} = useGetWasteGuide()

  const fraction = wasteGuide?.waste_types.find(
    wasteType => wasteType.code.toLowerCase() === fractionCode.toLowerCase(),
  )

  useEffect(() => {
    if (isFocused && !isLoading && (!fraction || !hasValidAddress)) {
      if (navigation.getState().routes.length === 1) {
        // If arriving from deeplink we navigate to the root of the Stack
        navigation.replace(ModuleSlug['waste-guide'])
      } else {
        // Pop to the root of the stack is no valid address or fraction while while navigating through module.
        navigation.popToTop()
      }
    }
  }, [hasValidAddress, fraction, navigation, isLoading, isFocused])

  useLayoutEffect(() => {
    if (fraction) {
      navigation.setOptions({
        headerTitle: fraction.label,
      })
    }
  }, [fraction, navigation])

  if (isLoading && (!fraction || !hasValidAddress)) {
    return <PleaseWait testID="WasteGuideFractionScreenPleaseWait" />
  }

  if (!fraction) {
    return null
  }

  return (
    <Screen
      keyboardAware
      testID="WasteGuideFractionScreen">
      <Column gutter="sm">
        <Box insetHorizontal="md">
          <Fraction
            fraction={fraction}
            testID="WasteGuideFraction"
          />
        </Box>
        <Survey entryPoint="waste-guide-fraction-info" />
      </Column>
    </Screen>
  )
}
