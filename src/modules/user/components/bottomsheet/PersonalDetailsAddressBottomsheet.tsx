import {useEffect} from 'react'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {SingleSelectable} from '@/components/ui/containers/SingleSelectable'
import {Column} from '@/components/ui/layout/Column'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Title} from '@/components/ui/text/Title'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {useMyAddress} from '@/modules/address/exports/hooks/useMyAddress'
import {useRemoveMyAddress} from '@/modules/address/exports/hooks/useRemoveMyAddress'
import {getAddressLineWithCityIfNotAmsterdam} from '@/modules/address/exports/utils/getAddressLineWithCityIfNotAmsterdam'
import {AddressModalName} from '@/modules/address/routes'

export const PersonalDetailsAddressBottomsheet = () => {
  const navigation = useNavigation()
  const address = useMyAddress()
  const {close} = useBottomSheet()
  const removeAddress = useRemoveMyAddress(false)

  useEffect(() => {
    if (!address) {
      navigation.navigate(AddressModalName.myAddressForm, {
        showAlertAfterSuccess: false,
      })
    }
  }, [address, navigation])

  if (!address) {
    return null
  }

  return (
    <Box
      insetBottom="md"
      insetHorizontal="md">
      <Column gutter="lg">
        <SingleSelectable accessibilityRole="header">
          <Column gutter="xs">
            <Title
              accessible={false}
              level="h5"
              text="Adres"
            />
            <Paragraph accessible={false}>
              {getAddressLineWithCityIfNotAmsterdam(address)}
            </Paragraph>
          </Column>
        </SingleSelectable>
        <Column gutter="xl">
          <Button
            accessibilityHint="Dubbeltik om uw adres te wijzigen"
            label="Wijzigen"
            onPress={() =>
              navigation.navigate(AddressModalName.myAddressForm, {
                showAlertAfterSuccess: false,
              })
            }
            testID="PersonalDetailsAddressBottomsheetChangeAddressButton"
            variant="secondary"
          />
          <Button
            accessibilityHint="Dubbeltik om uw adres te verwijderen"
            label="Verwijderen"
            onPress={() => {
              removeAddress()
              close()
            }}
            testID="PersonalDetailsAddressBottomsheetChangeAddressButton"
            variant="tertiaryDestructive"
          />
        </Column>
      </Column>
    </Box>
  )
}
