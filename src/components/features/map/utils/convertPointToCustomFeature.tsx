import type {Feature, Point} from 'geojson'
import {CustomMarker} from '@/components/features/map/marker/CustomMarker'
import {MapMarkerVariant} from '@/components/features/map/marker/MapMarkerVariants'
import type {MarkerProperties} from '@/components/features/map/types'
import type {TestProps} from '@/components/ui/types'
import type {
  FeatureProperties,
  ServiceMapResponse,
  ServicePointFeature,
} from '@/modules/service/exports/types'

export type CustomPointFeature = Feature<Point, Properties>

type Properties = MarkerProperties &
  Pick<FeatureProperties, 'aapp_subtitle' | 'aapp_title'>

export const convertPointToCustomPointFeature =
  (
    icons: ServiceMapResponse['icons_to_include'],
    testID: TestProps['testID'] = 'CustomPointMarker',
    onMarkerPress?: (id?: string | number) => void,
  ) =>
  (
    {id, properties, ...feature}: ServicePointFeature,
    index: number,
  ): CustomPointFeature => {
    const {aapp_icon_type, ...restProperties} = properties
    const icon = icons && aapp_icon_type ? icons[aapp_icon_type] : undefined

    const iconProps = icon
      ? {
          Icon: (
            <CustomMarker
              icon={{
                circleColor: icon.circle_color,
                path: icon.path,
                pathColor: icon.path_color,
              }}
              testID={testID}
            />
          ),
        }
      : {variant: MapMarkerVariant.pin}

    return {
      ...feature,
      properties: {
        id: id || `${restProperties.aapp_title}-${index}`,
        ...restProperties,
        ...iconProps,
        onMarkerPress: () => onMarkerPress?.(id),
      } satisfies Properties,
    }
  }
