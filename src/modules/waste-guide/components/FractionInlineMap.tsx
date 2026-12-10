import {skipToken} from '@reduxjs/toolkit/query'
import {useMemo, useState} from 'react'
import type {Region} from 'react-native-maps'
import {HideFromAccessibility} from '@/components/features/accessibility/HideFromAccessibility'
import {Clusterer} from '@/components/features/map/clusters/Clusterer'
import {
  AMSTERDAM_REGION,
  DEFAULT_CLUSTER_OPTIONS,
} from '@/components/features/map/constants'
import {InlineMap} from '@/components/features/map/InlineMap'
import {MapFocus} from '@/components/features/map/types'
import {
  convertPointToCustomPointFeature,
  type CustomPointFeature,
} from '@/components/features/map/utils/convertPointToCustomFeature'
import {Pressable} from '@/components/ui/buttons/Pressable'
import {Skeleton} from '@/components/ui/feedback/Skeleton'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {useSelectedAddress} from '@/modules/address/exports/hooks/useSelectedAddress'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {useServiceQuery} from '@/modules/service/exports/service'
import type {ServicePointFeature} from '@/modules/service/exports/types'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'
import type {WasteType} from '@/modules/waste-guide/types'

const DELTA = 0.003
const CLUSTER_RADIUS = 10
const CLUSTER_OPTIONS = {...DEFAULT_CLUSTER_OPTIONS, radius: CLUSTER_RADIUS}

export const FractionInlineMap = ({service_map_id, code, label}: WasteType) => {
  const navigation = useNavigation()
  const {address, isFetching} = useSelectedAddress(ModuleSlug['waste-guide'])
  const [region, setRegion] = useState<Region | undefined>()

  const {
    data: service,
    isLoading,
    isError,
  } = useServiceQuery(service_map_id || skipToken)
  const {data, icons_to_include} = service || {}

  const initialRegion = useMemo<Region | undefined>(() => {
    if (!address?.coordinates) {
      return
    }

    return {
      latitude: address.coordinates.lat,
      longitude: address.coordinates.lon,
      latitudeDelta: DELTA,
      longitudeDelta: DELTA,
    }
  }, [address])

  const points = useMemo<CustomPointFeature[]>(() => {
    if (!data || typeof data !== 'object' || !('features' in data)) {
      return []
    }

    return data.features
      .filter(
        (feature): feature is ServicePointFeature =>
          feature.geometry.type === 'Point',
      )
      .map(
        convertPointToCustomPointFeature(
          icons_to_include,
          'FractionInlineMapMarker',
        ),
      )
  }, [data, icons_to_include])

  if (!service_map_id || isError) {
    return null
  }

  const isInitialLoading = isLoading || (isFetching && !initialRegion)

  return (
    <HideFromAccessibility>
      <Skeleton isLoading={isInitialLoading}>
        <Pressable
          accessible={false}
          disabled={isInitialLoading}
          onPress={() =>
            navigation.navigate(WasteGuideRouteName.wasteGuideFractionMap, {
              id: service_map_id,
              title: `Inleverplek ${label?.toLowerCase()}`,
            })
          }
          pointerEvents="box-only"
          testID={`Fraction${code}InlineMapButton`}>
          <InlineMap
            focusType={MapFocus.address}
            initialRegion={initialRegion}
            isLoading={isInitialLoading}
            moduleSlug={ModuleSlug['waste-guide']}
            onRegionChangeComplete={setRegion}>
            {mapDimensions => (
              <Clusterer
                clusterOptions={CLUSTER_OPTIONS}
                data={points}
                mapDimensions={mapDimensions}
                mapIdentifier={`${ModuleSlug['waste-guide']}.${code}`}
                region={region ?? initialRegion ?? AMSTERDAM_REGION}
              />
            )}
          </InlineMap>
        </Pressable>
      </Skeleton>
    </HideFromAccessibility>
  )
}
