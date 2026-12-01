import type {NavigationProps} from '@/app/navigation/types'
import {BottomSheet} from '@/components/features/bottom-sheet/BottomSheet'
import {MapViewSwitchProvider} from '@/components/features/map/providers/MapViewSwitch.provider'
import {MapFocus} from '@/components/features/map/types'
import {Screen} from '@/components/features/screen/Screen'
import {useLocationType} from '@/modules/address/exports/hooks/useLocationType'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {createBottomsheetVariants} from '@/modules/service/exports/bottomsheetVariants'
import {ServiceHeaderButton} from '@/modules/service/exports/ServiceHeaderButton'
import {ServiceMapFiltersProvider} from '@/modules/service/exports/ServiceMapFiltersProvider'
import {ServicePointView} from '@/modules/service/exports/ServicePointView'
import type {WasteGuideRouteName} from '@/modules/waste-guide/routes'

type Props = NavigationProps<WasteGuideRouteName.wasteGuideFractionMap>

export const WasteGuideFractionMapScreen = ({route}: Props) => {
  const locationType = useLocationType(ModuleSlug['waste-guide'])
  const {id, title} = route.params

  return (
    <MapViewSwitchProvider>
      <ServiceMapFiltersProvider serviceId={id}>
        <Screen
          bottomSheet={
            <BottomSheet
              scroll
              testID="WasteGuideFractionMapScreenBottomSheet"
              variants={createBottomsheetVariants(id)}
              withCloseButton
            />
          }
          headerOptions={{
            disableHorizontalInsets: true,
            headerTitle: title,
            SideComponent: ServiceHeaderButton,
          }}
          scroll={false}
          testID="WasteGuideFractionMapScreen"
          withBottomInset={false}>
          <ServicePointView
            focusType={
              locationType === 'location'
                ? MapFocus.userInInitialRegion
                : MapFocus.address
            }
            id={id}
            moduleSlug={ModuleSlug['waste-guide']}
          />
        </Screen>
      </ServiceMapFiltersProvider>
    </MapViewSwitchProvider>
  )
}
