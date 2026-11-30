import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {NavigationButton} from '@/components/ui/buttons/NavigationButton'
import {PersonalDetailsBottomSheetVariant} from '@/modules/user/components/bottomsheet/bottomsheetVariants'
import {useSecureUserPhone} from '@/modules/user/hooks/useSecureUserPhone'

export const PersonalDetailsPhoneButton = () => {
  const {open} = useBottomSheet()
  const {secureUserPhone, isLoading} = useSecureUserPhone()

  return (
    <NavigationButton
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
