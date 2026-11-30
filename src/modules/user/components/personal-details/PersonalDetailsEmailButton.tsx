import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {NavigationButton} from '@/components/ui/buttons/NavigationButton'
import {PersonalDetailsBottomSheetVariant} from '@/modules/user/components/bottomsheet/bottomsheetVariants'
import {useSecureUserEmail} from '@/modules/user/hooks/useSecureUserEmail'

export const PersonalDetailsEmailButton = () => {
  const {open} = useBottomSheet()
  const {secureUserEmail, isLoading} = useSecureUserEmail()

  return (
    <NavigationButton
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
