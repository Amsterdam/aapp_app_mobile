import {BottomSheet} from '@/components/features/bottom-sheet/BottomSheet'
import {MapViewSwitchProvider} from '@/components/features/map/providers/MapViewSwitch.provider'
import {Screen} from '@/components/features/screen/Screen'
import {BoatChargingView} from '@/modules/boat-charging/components/BoatChargingView'
import {boatChargingMapBottomsheetVariants} from '@/modules/boat-charging/components/bottomsheet/bottomsheetVariants'
import {BoatChargingHeaderButtons} from '@/modules/boat-charging/components/header/BoatChargingHeaderButtons'
import {BoatChargingHeaderMenu} from '@/modules/boat-charging/components/header/BoatChargingHeaderMenu'
import {BoatChargingSessionBar} from '@/modules/boat-charging/components/session/BoatChargingSessionBar'
import {BoatChargingSessionsProvider} from '@/modules/boat-charging/providers/BoatChargingSessions.provider'
import {ModuleSlug} from '@/modules/generated/slugs.generated'

export const BoatChargingScreen = () => (
  <BoatChargingSessionsProvider>
    <MapViewSwitchProvider>
      <Screen
        bottomSheet={
          <BottomSheet
            scroll
            testID="BoatChargingMapBottomSheet"
            variants={boatChargingMapBottomsheetVariants}
            withCloseButton
          />
        }
        headerOptions={{
          headerTitle: 'Boot laden',
          SideComponent: BoatChargingHeaderButtons,
        }}
        moduleAlertsSlug={ModuleSlug['boat-charging']}
        scroll={false}
        stickyHeader={
          <>
            <BoatChargingSessionBar />
            <BoatChargingHeaderMenu />
          </>
        }
        testID="BoatChargingScreen"
        withBottomInset={false}>
        <BoatChargingView />
      </Screen>
    </MapViewSwitchProvider>
  </BoatChargingSessionsProvider>
)
