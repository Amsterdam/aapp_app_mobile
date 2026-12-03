import {skipToken} from '@reduxjs/toolkit/query'
import {useMemo} from 'react'
import {FlatList, StyleSheet} from 'react-native'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {MapFilters} from '@/components/features/map/filters/MapFilters'
import {
  ConditionType,
  useGetFilteredFeatures,
} from '@/components/features/map/hooks/useGetFilteredFeatures'
import {
  MapControlBottomSheetKey,
  useMapControlsToggleBottomSheetButton,
} from '@/components/features/map/hooks/useMapControlsToggleBottomSheetButton'
import {useMapFilters} from '@/components/features/map/hooks/useMapFilters'
import {MapControlsButton} from '@/components/features/map/MapControlsButton'
import {convertGeometryToPoint} from '@/components/features/map/utils/convertGeometryToPoint'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {Column} from '@/components/ui/layout/Column'
import {Phrase} from '@/components/ui/text/Phrase'
import {AddressSwitch} from '@/modules/address/exports/AddressSwitch'
import {useSelectedAddress} from '@/modules/address/exports/hooks/useSelectedAddress'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {ServicePointEmptyList} from '@/modules/service/components/ServicePointEmptyList'
import {ServicePointListItem} from '@/modules/service/components/ServicePointListItem'
import type {
  Service,
  ServicePointFeature,
} from '@/modules/service/exports/types'
import {useServiceQuery} from '@/modules/service/service'
import {layoutStyles} from '@/styles/layoutStyles'
import type {Theme} from '@/themes/themes'
import {useThemable} from '@/themes/useThemable'
import {sortByDistanceToAddress} from '@/utils/sort/sortByDistanceToAddress'

type Props = {
  id: Service['id']
  moduleSlug: ModuleSlug
  onMapElementPress: (id: ServicePointFeature['id']) => void
}

export const ServicePointList = ({
  id: serviceId,
  onMapElementPress,
  moduleSlug,
}: Props) => {
  const insets = useSafeAreaInsets()
  const styles = useThemable(createStyles(insets))
  const {address} = useSelectedAddress(moduleSlug)

  const {
    data: service,
    isLoading,
    isError,
    startedTimeStamp,
  } = useServiceQuery(serviceId || skipToken)
  const {data: geojson, icons_to_include: icons} = service || {}

  const {onPressControlButton: onPressLayersButton} =
    useMapControlsToggleBottomSheetButton(MapControlBottomSheetKey.layers)

  const {filters, layers} = useMapFilters()

  const pointFeatures = useMemo(
    () =>
      geojson && 'features' in geojson
        ? convertGeometryToPoint(geojson.features)
        : [],
    [geojson],
  )

  const filteredFeatures = useGetFilteredFeatures({
    features: pointFeatures,
    conditionType: layers?.length ? ConditionType.or : ConditionType.and,
  })

  const servicePointsByDistance = useMemo(() => {
    if (!filteredFeatures?.length) {
      return []
    }

    return sortByDistanceToAddress(
      filteredFeatures.map(feat => ({
        ...feat,
        lat: feat.geometry.coordinates[1],
        lon: feat.geometry.coordinates[0],
      })),
      address,
    )
  }, [filteredFeatures, address])

  if (isLoading) {
    return (
      <PleaseWait
        startedTimeStamp={startedTimeStamp}
        testID="ServicePointListPleaseWait"
      />
    )
  }

  if (!service || isError) {
    return (
      <SomethingWentWrong
        inset="md"
        testID="ServicePointListSomethingWentWrong"
      />
    )
  }

  return (
    <FlatList
      contentContainerStyle={[layoutStyles.grow, styles.contentContainer]}
      data={servicePointsByDistance}
      keyExtractor={point => String(point.id)}
      ListEmptyComponent={ServicePointEmptyList}
      ListHeaderComponent={
        <>
          {!!filters?.length && (
            <Box insetVertical="smd">
              <MapFilters testID="ServiceListFilters" />
            </Box>
          )}
          {!!layers?.length && (
            <Box
              insetRight="md"
              insetVertical="smd">
              <MapControlsButton
                accessibilityLabel="Kaartlagen weergeven"
                icon={{name: 'layers'}}
                onPress={onPressLayersButton}
                testID="ServicePointListLayersButton"
                text="Kaartlagen"
              />
            </Box>
          )}

          <Box insetHorizontal="md">
            <Column gutter="lg">
              <AddressSwitch
                moduleSlug={moduleSlug}
                testID="ServicePointListAddressSwitch"
              />

              {!!address && (
                <Phrase color="secondary">
                  Resultaten gesorteerd op afstand:
                </Phrase>
              )}
            </Column>
          </Box>
        </>
      }
      renderItem={({item: servicePoint}) => (
        <ServicePointListItem
          icon={
            servicePoint.properties.aapp_icon_type
              ? icons?.[servicePoint.properties.aapp_icon_type]
              : undefined
          }
          listProperty={service.list_property}
          moduleSlug={moduleSlug}
          onPress={onMapElementPress}
          servicePoint={servicePoint}
        />
      )}
    />
  )
}

const createStyles =
  (insets: ReturnType<typeof useSafeAreaInsets>) => (theme: Theme) =>
    StyleSheet.create({
      contentContainer: {
        paddingBottom: theme.size.spacing.md + insets.bottom,
      },
    })
