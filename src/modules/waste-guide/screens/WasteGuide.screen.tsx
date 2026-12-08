import {Screen} from '@/components/features/screen/Screen'
import {Box} from '@/components/ui/containers/Box'
import {HorizontalSafeArea} from '@/components/ui/containers/HorizontalSafeArea'
import {Column} from '@/components/ui/layout/Column'
import {useDeviceContext} from '@/hooks/useDeviceContext'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {BottomSheetSurvey} from '@/modules/survey/exports/BottomSheetSurvey'
import {WasteCardButton} from '@/modules/waste-guide/components/waste-card/WasteCardButton'
import {WasteGuide} from '@/modules/waste-guide/components/WasteGuide'
import {WasteGuideAddressSwitch} from '@/modules/waste-guide/components/WasteGuideAddressSwitch'
import {WasteGuideInformation} from '@/modules/waste-guide/components/WasteGuideInformation'
import {WasteGuideMoreOptions} from '@/modules/waste-guide/components/WasteGuideMoreOptions'
import {WasteGuideNotificationToggleBox} from '@/modules/waste-guide/components/WasteGuideNotificationToggleBox'
import {WasteGuideShareIconButton} from '@/modules/waste-guide/components/WasteGuideShareIconButton'

export const WasteGuideScreen = () => {
  const {isPortrait} = useDeviceContext()

  return (
    <Screen
      bottomSheet={<BottomSheetSurvey testID="SelectLocationTypeBottomSheet" />}
      headerOptions={{SideComponent: WasteGuideShareIconButton}}
      moduleAlertsSlug={ModuleSlug['waste-guide']}
      testID="WasteGuideScreen"
      withLeftInset={isPortrait}
      withRightInset={isPortrait}>
      <HorizontalSafeArea>
        <Box>
          <Column gutter="xl">
            <WasteGuideAddressSwitch />
            <WasteCardButton />
            <WasteGuide />
            <WasteGuideNotificationToggleBox />
            <WasteGuideMoreOptions />
            <WasteGuideInformation />
          </Column>
        </Box>
      </HorizontalSafeArea>
    </Screen>
  )
}
