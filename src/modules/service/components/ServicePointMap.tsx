import {skipToken} from '@reduxjs/toolkit/query'
import type {Feature} from 'geojson'
import {useMemo, useState} from 'react'
import {type Region} from 'react-native-maps'
import {Clusterer} from '@/components/features/map/clusters/Clusterer'
import {
  DEFAULT_CLUSTER_OPTIONS,
  HIGH_DATA_COUNT_CLUSTER_OPTIONS,
} from '@/components/features/map/constants'
import {MapFilters} from '@/components/features/map/filters/MapFilters'
import {useInitialRegion} from '@/components/features/map/hooks/useInitialRegion'
import {useMapFilters} from '@/components/features/map/hooks/useMapFilters'
import {LineString} from '@/components/features/map/line-string/LineString'
import {MapBase} from '@/components/features/map/MapBase'
import {Polygons} from '@/components/features/map/polygon/Polygons'
import {ControlVariant, MapFocus} from '@/components/features/map/types'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {useSelectedAddress} from '@/modules/address/exports/hooks/useSelectedAddress'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import type {Service} from '@/modules/service/exports/types'
import {useGetMapData} from '@/modules/service/hooks/useGetMapData'
import {useServiceQuery} from '@/modules/service/service'

type Props = {
  focusType?: MapFocus
  id: Service['id']
  moduleSlug: ModuleSlug
  onMapElementPress: (id: Feature['id']) => void
}

export const ServicePointMap = ({
  id: serviceId,
  onMapElementPress,
  focusType = MapFocus.user,
  moduleSlug,
}: Props) => {
  const [region, setRegion] = useState<Region | undefined>()
  const {address} = useSelectedAddress(moduleSlug)

  const {
    data: service,
    isLoading,
    isError,
    startedTimeStamp,
  } = useServiceQuery(serviceId || skipToken)
  const {
    data: {lineStrings, polygons, points},
  } = useGetMapData(service, serviceId, onMapElementPress)

  const {icons_to_include, data} = service || {}

  const initialRegion = useInitialRegion(data, focusType !== MapFocus.specific)

  const {layers} = useMapFilters()

  const controls: ControlVariant[] = useMemo(() => {
    const result: ControlVariant[] = [ControlVariant.location]

    if (layers?.length) {
      result.unshift(ControlVariant.layers)
    } else if (icons_to_include) {
      result.unshift(ControlVariant.legend)
    }

    return result
  }, [layers, icons_to_include])

  const addressRegion = useMemo<Region | undefined>(() => {
    if (focusType !== MapFocus.address || !address?.coordinates) {
      return
    }

    return {
      latitude: address.coordinates.lat,
      longitude: address.coordinates.lon,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }
  }, [address, focusType])

  if (isLoading) {
    return (
      <PleaseWait
        startedTimeStamp={startedTimeStamp}
        testID="ServiceMapPleaseWait"
      />
    )
  }

  return (
    <MapBase
      controls={controls}
      FilterComponent={<MapFilters testID="ServiceMapFilters" />}
      focusType={focusType}
      initialRegion={addressRegion ?? initialRegion}
      isError={isError}
      moduleSlug={ModuleSlug.service}
      onRegionChangeComplete={setRegion}>
      {!!polygons?.length && (
        <Polygons
          data={polygons}
          onPress={onMapElementPress}
        />
      )}
      {!!lineStrings?.length &&
        lineStrings.map((feature, index) => (
          <LineString
            colors={
              feature.properties.aapp_icon_type
                ? icons_to_include?.[feature.properties.aapp_icon_type]?.colors
                : undefined
            }
            coordinates={
              'coordinates' in feature.geometry
                ? feature.geometry.coordinates
                : []
            }
            id={feature.id ?? `feature-${index}`}
            key={feature.id ?? `feature-${index}`}
            onPress={onMapElementPress}
            region={region}
            strokeColor={feature.properties.stroke as string | null}
            strokeWidth={
              feature.properties['stroke-width']
                ? Number(feature.properties['stroke-width'])
                : null
            }
          />
        ))}
      <Clusterer
        clusterOptions={
          points.length < 400
            ? DEFAULT_CLUSTER_OPTIONS
            : HIGH_DATA_COUNT_CLUSTER_OPTIONS
        }
        data={points}
        mapIdentifier={`${ModuleSlug.service}.${serviceId}`}
        region={region}
        shouldGroup
      />
    </MapBase>
  )
}
