import {useMemo} from 'react'
import {useSelectedAddress} from '@/modules/address/exports/hooks/useSelectedAddress'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {
  ServiceDetailPropertyType,
  type ServiceMapResponse,
  type ServicePointFeature,
} from '@/modules/service/exports/types'
import {formatPropertyValue} from '@/modules/service/utils/formatPropertyValue'
import {getFormattedDistanceToPoint} from '@/utils/transform/getFormattedDistanceToPoint'

export const useServicePointListItemData = (
  servicePoint: ServicePointFeature,
  listProperty: ServiceMapResponse['list_property'],
  moduleSlug: ModuleSlug,
) => {
  const {address} = useSelectedAddress(moduleSlug)

  const distanceToPoint = useMemo(
    () =>
      getFormattedDistanceToPoint(
        {
          lat: servicePoint.geometry.coordinates[1],
          lon: servicePoint.geometry.coordinates[0],
        },
        address?.coordinates,
      ),
    [servicePoint, address],
  )

  const listPropertyValue = useMemo(() => {
    if (servicePoint?.properties && listProperty) {
      return formatPropertyValue(
        listProperty.type as ServiceDetailPropertyType,
        servicePoint.properties[listProperty.key],
      )
    }
  }, [servicePoint, listProperty])

  const accessibilityLabel = useMemo(
    () =>
      [
        servicePoint.properties.aapp_title,
        listPropertyValue,
        distanceToPoint ? `Afstand: ${distanceToPoint}` : undefined,
      ]
        .filter(Boolean)
        .join(', '),
    [servicePoint, listPropertyValue, distanceToPoint],
  )

  return {listPropertyValue, accessibilityLabel, distanceToPoint}
}
