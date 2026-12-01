import type {NavigationProps} from '@/app/navigation/types'
import {BottomSheet} from '@/components/features/bottom-sheet/BottomSheet'
import {MapViewSwitchProvider} from '@/components/features/map/providers/MapViewSwitch.provider'
import {MapFocus} from '@/components/features/map/types'
import {Screen} from '@/components/features/screen/Screen'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {usePrideEvents} from '@/modules/pride/hooks/usePrideEvents'
import {PrideRouteName} from '@/modules/pride/routes'
import {createBottomsheetVariants} from '@/modules/service/exports/bottomsheetVariants'
import {ServiceHeaderButton} from '@/modules/service/exports/ServiceHeaderButton'
import {ServiceMapFiltersProvider} from '@/modules/service/exports/ServiceMapFiltersProvider'
import {ServicePointView} from '@/modules/service/exports/ServicePointView'

type Props = NavigationProps<PrideRouteName.details>

export const PrideDetailsScreen = ({route}: Props) => {
  usePrideEvents() // To render the events on the map

  return (
    <MapViewSwitchProvider>
      <ServiceMapFiltersProvider serviceId={route.params.id}>
        <Screen
          bottomSheet={
            <BottomSheet
              scroll
              testID="PrideDetailsScreenBottomSheet"
              variants={createBottomsheetVariants(route.params.id)}
              withCloseButton
            />
          }
          headerOptions={{
            disableHorizontalInsets: true,
            headerTitle: route.params.title,
            SideComponent: ServiceHeaderButton,
          }}
          scroll={false}
          testID="PrideDetailsScreen"
          withBottomInset={false}>
          <ServicePointView
            focusType={MapFocus.amsterdam}
            id={route.params.id}
            moduleSlug={ModuleSlug.pride}
          />
        </Screen>
      </ServiceMapFiltersProvider>
    </MapViewSwitchProvider>
  )
}
