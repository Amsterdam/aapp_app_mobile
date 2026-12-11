import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {NavigationButton} from '@/components/ui/buttons/NavigationButton'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {PersonalDetailsBottomSheetVariant} from '@/modules/user/components/bottomsheet/bottomsheetVariants'
import {SecureItemKey} from '@/utils/secureStorage'

export const PersonalDetailsPhoneButton = () => {
  const {open} = useBottomSheet()
  const {item: secureUserPhone, isLoading} = useGetSecureItem(
    SecureItemKey.userPhone,
  )

  return (
    <NavigationButton
      accessibilityHint={`Dubbeltik om uw telefoonnummer ${secureUserPhone ? 'te wijzigen' : 'in te vullen'}`}
      chevronColor="secondary"
      chevronSize="ml"
      description={secureUserPhone ?? 'Vul telefoonnummer in'}
      icon={{name: isLoading ? 'spinner' : 'phone'}}
      insetVertical="sm"
      isDescriptionBelowIcon={false}
      onPress={() => open(PersonalDetailsBottomSheetVariant.phone)}
      testID="PersonalDetailsPhoneButton"
      title="Telefoonnummer"
    />
  )
}
