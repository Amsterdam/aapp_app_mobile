import type {Feature} from 'geojson'
import {useCallback, type ComponentProps} from 'react'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {MapViewSwitchView} from '@/components/features/map/MapViewSwitchView'
import type {MapFocus} from '@/components/features/map/types'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {ServicePointList} from '@/modules/service/components/ServicePointList'
import {ServicePointMap} from '@/modules/service/components/ServicePointMap'
import {ServiceMapBottomSheetVariant} from '@/modules/service/exports/bottomsheetVariants'
import type {Service} from '@/modules/service/exports/types'
import {setSelectedServicePointId} from '@/modules/service/slice'

type Props = {
  focusType?: MapFocus
  id: Service['id']
  /**
   * @default ModuleSlug.service
   */
  moduleSlug?: ModuleSlug
}

export const ServicePointView = (props: Props) => {
  const dispatch = useDispatch()
  const {open} = useBottomSheet()
  const {id: serviceId, moduleSlug = ModuleSlug.service} = props

  const onMapElementPress = useCallback(
    (servicePointId: Feature['id']) => {
      if (!servicePointId) {
        return
      }

      dispatch(setSelectedServicePointId({servicePointId, serviceId}))
      open(ServiceMapBottomSheetVariant.servicePointDetails)
    },
    [dispatch, open, serviceId],
  )

  return (
    <MapViewSwitchView<ComponentProps<typeof ServicePointMap>>
      componentMap={{
        map: ServicePointMap,
        list: ServicePointList,
      }}
      onMapElementPress={onMapElementPress}
      {...props}
      moduleSlug={moduleSlug}
    />
  )
}
