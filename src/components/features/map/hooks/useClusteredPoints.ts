import {useMemo} from 'react'
import type {LayoutRectangle} from 'react-native'
import Supercluster from 'react-native-clusterer'
import type {Supercluster as SuperclusterTypes} from 'react-native-clusterer'
import type {Region} from 'react-native-maps'
import type {
  ClusterOptions,
  ClusterProperties,
  MarkerProperties,
} from '@/components/features/map/types'

/**
 * Uses the native clustering engine without the library hook's eager index
 * creation on every render or effect-driven state updates. Reuses the index
 * until data or settings change; recalculates clusters when viewport values change.
 *
 * @param data Point features to index; keep the array reference stable when unchanged.
 * @param mapDimensions Measured viewport width and height in pixels.
 * @param region Visible map center and latitude/longitude spans.
 * @param clusterOptions Clustering settings; undefined values preserve library defaults.
 * @returns A tuple containing visible points/clusters and the native clustering index.
 */
export const useClusteredPoints = (
  data: SuperclusterTypes.PointFeature<MarkerProperties>[],
  {width, height}: Pick<LayoutRectangle, 'height' | 'width'>,
  {latitude, longitude, latitudeDelta, longitudeDelta}: Region,
  {extent, radius, minPoints, minZoom, maxZoom, generateId}: ClusterOptions,
) => {
  const supercluster = useMemo(
    () =>
      new Supercluster<MarkerProperties, ClusterProperties>({
        // The spreads below reserves the library’s defaults when optional properties are undefined.
        ...(extent !== undefined && {extent}),
        ...(radius !== undefined && {radius}),
        ...(minPoints !== undefined && {minPoints}),
        ...(minZoom !== undefined && {minZoom}),
        ...(maxZoom !== undefined && {maxZoom}),
        ...(generateId !== undefined && {generateId}),
      }).load(data),
    [data, extent, radius, minPoints, minZoom, maxZoom, generateId],
  )

  const points = useMemo(
    () =>
      supercluster.getClustersFromRegion(
        {latitude, longitude, latitudeDelta, longitudeDelta},
        {width, height},
      ),
    [
      supercluster,
      latitude,
      longitude,
      latitudeDelta,
      longitudeDelta,
      width,
      height,
    ],
  )

  return [points, supercluster] as const
}
