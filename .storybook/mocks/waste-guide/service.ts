import {
  ServiceEndpointName,
  type ServiceMapResponse,
} from '@/modules/service/exports/types'
import {serviceApi} from '@/modules/service/service'
import {store} from '@/store/store'

const textileContainerMap: ServiceMapResponse = {
  data: {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [4.895, 52.37],
        },
        properties: {
          aapp_title: 'Textielcontainer',
        },
      },
    ],
  },
  filters: [],
  layers: [],
  list_property: {key: 'aapp_title', type: 'string'},
  properties_to_include: [],
}

export const loadWasteGuideInlineMap = () => {
  store.dispatch(
    serviceApi.util.upsertQueryEntries([
      {
        endpointName: ServiceEndpointName.service,
        arg: '7',
        value: textileContainerMap,
      },
    ]),
  )

  return {}
}
