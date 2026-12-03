import {skipToken} from '@reduxjs/toolkit/query'
import {useMemo} from 'react'
import type {Region} from 'react-native-maps'
import {MiniMapBase} from '@/components/features/map/MapBase'
import {MapFocus} from '@/components/features/map/types'
import {Pressable} from '@/components/ui/buttons/Pressable'
import {Skeleton} from '@/components/ui/feedback/Skeleton'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {useSelectedAddress} from '@/modules/address/exports/hooks/useSelectedAddress'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {useServiceQuery} from '@/modules/service/exports/service'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'
import type {WasteType} from '@/modules/waste-guide/types'

const DELTA = 0.005

export const FractionMiniMap = (fraction: WasteType) => {
  const {service_map_id, code, label} = fraction
  const navigation = useNavigation()

  const {
    // data: service,
    isLoading,
    isError,
  } = useServiceQuery(service_map_id || skipToken)

  const {address, isFetching} = useSelectedAddress(ModuleSlug['waste-guide'])

  //   const {data, icons_to_include} = service || {}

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

  //   const points = useMemo(() => {}, [data, icons_to_include])

  if (!service_map_id || isError) {
    return null
  }

  return (
    <Skeleton isLoading={isLoading}>
      <Pressable
        accessibilityHint="Dubbeltik om de kaart met inleverplekken te bekijken"
        accessibilityLabel="Kaart met inleverplekken in de buurt"
        accessibilityRole="link"
        disabled={isLoading}
        onPress={() =>
          navigation.navigate(WasteGuideRouteName.wasteGuideFractionMap, {
            id: service_map_id,
            title: label,
          })
        }
        pointerEvents="box-only"
        testID={`Fraction${code}MiniMapButton`}>
        <MiniMapBase
          focusType={MapFocus.address}
          initialRegion={initialRegion}
          isLoading={isLoading || isFetching}
          moduleSlug={ModuleSlug['waste-guide']}>
          {null}
        </MiniMapBase>
      </Pressable>
    </Skeleton>
  )
}
