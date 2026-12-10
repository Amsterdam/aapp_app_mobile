import {BottomSheet} from '@/components/features/bottom-sheet/BottomSheet'
import {MapViewSwitchProvider} from '@/components/features/map/providers/MapViewSwitch.provider'
import {Screen} from '@/components/features/screen/Screen'
import {bottomsheetVariants} from '@/modules/elections/components/bottomsheet/bottomsheetVariants'
import {PollingStations} from '@/modules/elections/components/PollingStations'
import {PollingStationsHeaderButton} from '@/modules/elections/components/PollingStationsHeaderButton'
import {ModuleSlug} from '@/modules/generated/slugs.generated'

export const ElectionsScreen = () => (
  <MapViewSwitchProvider>
    <Screen
      bottomSheet={
        <BottomSheet
          scroll
          testID="PollingStationBottomSheet"
          variants={bottomsheetVariants}
          withCloseButton
        />
      }
      headerOptions={{
        SideComponent: PollingStationsHeaderButton,
      }}
      moduleAlertsSlug={ModuleSlug.elections}
      scroll={false}
      testID="ElectionsScreen"
      withBottomInset={false}>
      <PollingStations />
    </Screen>
  </MapViewSwitchProvider>
)
