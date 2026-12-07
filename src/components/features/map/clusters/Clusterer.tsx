import {useCallback} from 'react'
import {useWindowDimensions} from 'react-native'
import type {Supercluster} from 'react-native-clusterer'
import type {MapMarkerProps, Region} from 'react-native-maps'
import {ClusterSwitch} from '@/components/features/map/clusters/ClusterSwitch'
import {
  AMSTERDAM_REGION,
  DEFAULT_CLUSTER_OPTIONS,
} from '@/components/features/map/constants'
import {useClusteredPoints} from '@/components/features/map/hooks/useClusteredPoints'
import {useFilterOutPointsOutsideNetherlands} from '@/components/features/map/hooks/useFilterOutPointsOutsideNetherlands'
import type {MapIdentifier} from '@/components/features/map/MapSelectionContext'
import type {
  ClusterItem,
  ClusterProperties,
  MarkerProperties,
} from '@/components/features/map/types'

export type ClustererProps = {
  clusterOptions?: Supercluster.Options<
    MarkerProperties | ClusterProperties,
    MarkerProperties | ClusterProperties
  >
  data: Supercluster.PointFeature<MarkerProperties>[]
  mapDimensions?: {height: number; width: number}
  /**
   * Identifier used for storing and keeping track of marker selected states
   */
  mapIdentifier: MapIdentifier
  region?: Region
  shouldGroup?: boolean
} & Omit<MapMarkerProps, 'coordinate'>

const getItemKey = (item: ClusterItem) =>
  'cluster_id' in item.properties
    ? `cluster-${item.properties?.cluster_id}-${item.properties.point_count}`
    : `point-${item.properties?.id}`

export const Clusterer = ({
  data,
  mapIdentifier,
  region = AMSTERDAM_REGION,
  mapDimensions,
  shouldGroup = false,
  clusterOptions = DEFAULT_CLUSTER_OPTIONS,
}: ClustererProps) => {
  const dimensions = useWindowDimensions()
  const filteredData = useFilterOutPointsOutsideNetherlands(data)

  const [points, supercluster] = useClusteredPoints(
    filteredData,
    mapDimensions || dimensions,
    region,
    clusterOptions,
  )

  const getChildren = useCallback(
    (id: number) => {
      try {
        return supercluster.getChildren(id)
      } catch {
        return []
      }
    },
    [supercluster],
  )

  const renderItem = useCallback(
    (item: ClusterItem) => (
      <ClusterSwitch
        getChildren={getChildren}
        item={item}
        key={getItemKey(item)}
        mapIdentifier={mapIdentifier}
        shouldGroup={shouldGroup}
      />
    ),
    [getChildren, shouldGroup, mapIdentifier],
  )

  return points.map(renderItem)
}
