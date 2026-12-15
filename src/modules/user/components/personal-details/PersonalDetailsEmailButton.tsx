import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {NavigationButton} from '@/components/ui/buttons/NavigationButton'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {PersonalDetailsBottomSheetVariant} from '@/modules/user/components/bottomsheet/bottomsheetVariants'
import {SecureItemKey} from '@/utils/secureStorage'

export const PersonalDetailsEmailButton = () => {
  const {open} = useBottomSheet()
  const {item: secureUserEmail, isLoading} = useGetSecureItem(
    SecureItemKey.userEmail,
  )

  return (
    <NavigationButton
      accessibilityHint={`Dubbeltik om uw e-mailadres ${secureUserEmail ? 'te wijzigen' : 'in te vullen'}`}
      chevronColor="secondary"
      chevronSize="ml"
      description={secureUserEmail ?? 'Vul e-mailadres in'}
      icon={{name: isLoading ? 'spinner' : 'mail'}}
      insetVertical="sm"
      isDescriptionBelowIcon={false}
      onPress={() => open(PersonalDetailsBottomSheetVariant.email)}
      testID="PersonalDetailsEmailButton"
      title="E-mailadres"
    />
  )
}
