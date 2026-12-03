import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {TopTaskButton} from '@/components/ui/buttons/TopTaskButton'
import {Column} from '@/components/ui/layout/Column'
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

export const WasteGuideRecyclePointTopTaskButton = ({recyclePoint}: Props) => {
  const {address, commercialWaste, name} = recyclePoint
  const {navigate} = useNavigation()

  return (
    <MetaDataCard
      iconName="map-marker"
      testID="WasteGuideRecyclePointsLocationCard"
      title={'Adres'}>
      <Phrase accessible={false}>{getAddressLine1(address)}</Phrase>
      <Phrase accessible={false}>{getAddressLine2(address)}</Phrase>
      <InlineLink
        onPress={() => {
          navigate(WasteGuideRouteName.wasteGuideRecyclePointMap)
        }}
        testID="WasteGuideRecyclePointsSeeMapButton"
        variant="internal">
        Bekijk op de kaart
      </InlineLink>
    </MetaDataCard>
    // <TopTaskButton
    //   accessibilityHint="Tik om een ander recyclepunt te selecteren."
    //   accessibilityLabel={`${address.cityDistrict ?? ''}${commercialWaste ? '' : ', geen bedrijfsafval'}, ${getAddressLine1(address)} ${getAddressLine2(address)}`}
    //   icon={{name: 'recycle'}}
    //   insetHorizontal="no"
    //   onPress={() => openBottomSheet()}
    //   testID="RecyclePointTopTaskButton"
    //   text={
    //     <Column gutter="no">
    //       {!!address.cityDistrict && (
    //         <Phrase accessible={false}>
    //           {address.cityDistrict}
    //           {commercialWaste ? '' : ' (geen bedrijfsafval)'}
    //         </Phrase>
    //       )}
    //     </Column>
    //   }
    //   title={name}
    //   titleIconName="chevron-down"
    // />
  )
}
