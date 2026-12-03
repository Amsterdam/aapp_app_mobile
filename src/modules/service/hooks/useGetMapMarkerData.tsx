import {useMemo} from 'react'
import {
  ConditionType,
  useGetFilteredFeatures,
} from '@/components/features/map/hooks/useGetFilteredFeatures'
import {useMapFilters} from '@/components/features/map/hooks/useMapFilters'
import {convertPointToCustomPointFeature} from '@/components/features/map/utils/convertPointToCustomFeature'
import type {
  ServicePointFeature,
  ServiceMapResponse,
} from '@/modules/service/exports/types'

export const useGetMapMarkerData = (
  features: ServicePointFeature[],
  icons: ServiceMapResponse['icons_to_include'],
  onMarkerPress: (id: ServicePointFeature['id']) => void,
) => {
  const {layers} = useMapFilters()

  const filteredFeatures = useGetFilteredFeatures({
    features,
    conditionType: layers?.length ? ConditionType.or : ConditionType.and,
  })

  return useMemo(
    () =>
      filteredFeatures?.map(
        convertPointToCustomPointFeature(
          icons,
          'ServicePointCustomMarker',
          onMarkerPress,
        ),
      ),
    [filteredFeatures, onMarkerPress, icons],
  )
}
