import {CustomMarker} from '@/components/features/map/marker/CustomMarker'
import {MapMarkerVariant} from '@/components/features/map/marker/MapMarkerVariants'
import {convertPointToCustomPointFeature} from '@/components/features/map/utils/convertPointToCustomFeature'
import type {
  ServiceMapResponse,
  ServicePointFeature,
} from '@/modules/service/exports/types'

const createPointFeature = (
  overrides: Partial<ServicePointFeature> = {},
): ServicePointFeature => ({
  type: 'Feature',
  geometry: {
    type: 'Point',
    coordinates: [4.9, 52.3],
  },
  properties: {aapp_title: 'Place'},
  ...overrides,
})

describe('convertPointToCustomPointFeature', () => {
  it('uses the title and index when the feature has no ID and no icon', () => {
    const convertPoint = convertPointToCustomPointFeature(undefined)
    const feature = createPointFeature({
      properties: {
        aapp_title: 'Place',
        aapp_subtitle: undefined,
        aapp_icon_type: undefined,
        nullable_property: null,
        optional_property: undefined,
      },
    })

    const result = convertPoint(feature, 3)
    const {onMarkerPress, ...propertiesWithoutMarkerPress} = result.properties

    expect(result.type).toBe('Feature')
    expect(result.geometry).toEqual({
      type: 'Point',
      coordinates: [4.9, 52.3],
    })
    expect(propertiesWithoutMarkerPress).toEqual({
      id: 'Place-3',
      aapp_title: 'Place',
      aapp_subtitle: undefined,
      nullable_property: null,
      optional_property: undefined,
      variant: MapMarkerVariant.pin,
    })
    expect(onMarkerPress).toBeInstanceOf(Function)
    onMarkerPress?.()
  })

  it('preserves a feature ID and passes it to the marker press handler', () => {
    const onMarkerPress = jest.fn()
    const feature = createPointFeature({
      id: 'place-1',
      properties: {aapp_title: 'Place', aapp_subtitle: 'Details'},
    })

    const result = convertPointToCustomPointFeature(
      undefined,
      'CustomPointMarker',
      onMarkerPress,
    )(feature, 0)

    expect(result.properties.id).toBe('place-1')
    expect(result.properties.variant).toBe(MapMarkerVariant.pin)
    expect(result.properties.aapp_subtitle).toBe('Details')

    result.properties.onMarkerPress?.()

    expect(onMarkerPress).toHaveBeenCalledWith('place-1')
  })

  it('creates a custom marker when the feature icon is available', () => {
    const icons = {
      service: {
        circle_color: '#ffffff',
        path: 'M0 0',
        path_color: '#000000',
      },
    } satisfies NonNullable<ServiceMapResponse['icons_to_include']>
    const feature = createPointFeature({
      properties: {aapp_title: 'Place', aapp_icon_type: 'service'},
    })

    const result = convertPointToCustomPointFeature(icons, 'TestMarker')(
      feature,
      0,
    )

    expect(result.properties.variant).toBeUndefined()
    expect(result.properties.Icon?.type).toBe(CustomMarker)
    expect(result.properties.Icon?.props).toEqual({
      icon: {
        circleColor: '#ffffff',
        path: 'M0 0',
        pathColor: '#000000',
      },
      testID: 'TestMarker',
    })
  })
})
