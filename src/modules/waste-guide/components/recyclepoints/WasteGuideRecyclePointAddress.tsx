import {MetaDataCard} from '@/components/ui/MetaDataCard'
import {InlineLink} from '@/components/ui/text/InlineLink'
import {Phrase} from '@/components/ui/text/Phrase'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {
  getAddressLine1,
  getAddressLine2,
} from '@/modules/address/exports/utils/addDerivedAddressFields'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'
import type {WasteGuideRecyclePoint} from '@/modules/waste-guide/types'

type Props = {
  recyclePoint: WasteGuideRecyclePoint
}

export const WasteGuideRecyclePointAddress = ({recyclePoint}: Props) => {
  const {address, commercialWaste} = recyclePoint
  const {navigate} = useNavigation()

  return (
    <MetaDataCard
      actions={
        <InlineLink
          accessibilityRole="link"
          onPress={() => {
            navigate(WasteGuideRouteName.wasteGuideRecyclePointMap)
          }}
          testID="WasteGuideRecyclePointsSeeMapButton"
          variant="internal">
          Bekijk op de kaart
        </InlineLink>
      }
      iconName="map-marker"
      testID="WasteGuideRecyclePointsLocationCard"
      title={'Adres'}>
      {!!address.cityDistrict && (
        <Phrase accessible={false}>
          {address.cityDistrict}
          {commercialWaste ? '' : ' (geen bedrijfsafval)'}
        </Phrase>
      )}
      <Phrase accessible={false}>{getAddressLine1(address)}</Phrase>
      <Phrase accessible={false}>{getAddressLine2(address)}</Phrase>
    </MetaDataCard>
  )
}
