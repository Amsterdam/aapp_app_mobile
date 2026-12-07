import {renderHook} from '@testing-library/react-native'
import Supercluster from 'react-native-clusterer'
import type {Supercluster as SuperclusterTypes} from 'react-native-clusterer'
import type {Region} from 'react-native-maps'
import {DEFAULT_CLUSTER_OPTIONS} from '@/components/features/map/constants'
import {useClusteredPoints} from '@/components/features/map/hooks/useClusteredPoints'
import type {
  ClusterOptions,
  MarkerProperties,
} from '@/components/features/map/types'

jest.mock('react-native-clusterer', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    load: jest.fn().mockReturnThis(),
    getClustersFromRegion: jest.fn().mockReturnValue([]),
  })),
}))

const points: SuperclusterTypes.PointFeature<MarkerProperties>[] = [
  {
    type: 'Feature',
    geometry: {type: 'Point', coordinates: [4.9, 52.3]},
    properties: {id: 'collection-point'},
  },
]
const region: Region = {
  latitude: 52.3,
  longitude: 4.9,
  latitudeDelta: 0.003,
  longitudeDelta: 0.003,
}
const dimensions = {width: 300, height: 100}

type HookProps = {
  data: typeof points
  mapDimensions: typeof dimensions
  mapRegion: Region
  options: ClusterOptions
}

const initialProperties: HookProps = {
  data: points,
  mapDimensions: dimensions,
  mapRegion: region,
  options: DEFAULT_CLUSTER_OPTIONS,
}

describe('useClusteredPoints', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('loads the index and queries the viewport only once, including equivalent rerenders', () => {
    const {result, rerender} = renderHook(
      ({data, mapDimensions, mapRegion, options}: HookProps) =>
        useClusteredPoints(data, mapDimensions, mapRegion, options),
      {initialProps: initialProperties},
    )
    const index = result.current[1]
    const load = jest.spyOn(index, 'load')
    const getClustersFromRegion = jest.spyOn(index, 'getClustersFromRegion')
    const initialPoints = result.current[0]

    rerender({
      ...initialProperties,
      mapDimensions: {...dimensions},
      mapRegion: {...region},
      options: {...DEFAULT_CLUSTER_OPTIONS},
    })

    expect(Supercluster).toHaveBeenCalledTimes(1)
    expect(load).toHaveBeenCalledTimes(1)
    expect(load).toHaveBeenCalledWith(points)
    expect(getClustersFromRegion).toHaveBeenCalledTimes(1)
    expect(getClustersFromRegion).toHaveBeenCalledWith(region, dimensions)
    expect(result.current[0]).toBe(initialPoints)
    expect(result.current[1]).toBe(index)
  })

  it('reuses the index while recomputing clusters for region and dimension changes', () => {
    const {result, rerender} = renderHook(
      ({data, mapDimensions, mapRegion, options}: HookProps) =>
        useClusteredPoints(data, mapDimensions, mapRegion, options),
      {initialProps: initialProperties},
    )
    const index = result.current[1]
    const getClustersFromRegion = jest.spyOn(index, 'getClustersFromRegion')
    const nextRegion = {...region, longitudeDelta: 0.006}
    const nextDimensions = {width: 600, height: 200}

    rerender({...initialProperties, mapRegion: nextRegion})
    rerender({
      ...initialProperties,
      mapRegion: nextRegion,
      mapDimensions: nextDimensions,
    })

    expect(Supercluster).toHaveBeenCalledTimes(1)
    expect(getClustersFromRegion).toHaveBeenCalledTimes(3)
    expect(getClustersFromRegion).toHaveBeenLastCalledWith(
      nextRegion,
      nextDimensions,
    )
  })

  it('rebuilds the index when points or clustering options change', () => {
    const {rerender} = renderHook(
      ({data, mapDimensions, mapRegion, options}: HookProps) =>
        useClusteredPoints(data, mapDimensions, mapRegion, options),
      {initialProps: initialProperties},
    )
    const nextData = [...points]

    rerender({...initialProperties, data: nextData})
    rerender({
      ...initialProperties,
      data: nextData,
      options: {...DEFAULT_CLUSTER_OPTIONS, radius: 60},
    })

    expect(Supercluster).toHaveBeenCalledTimes(3)
    expect(Supercluster).toHaveBeenLastCalledWith({
      ...DEFAULT_CLUSTER_OPTIONS,
      radius: 60,
    })
  })

  it('leaves omitted options absent so the native library can apply its defaults', () => {
    renderHook(() => useClusteredPoints([], dimensions, region, {}))

    expect(Supercluster).toHaveBeenCalledWith({})
  })
})
