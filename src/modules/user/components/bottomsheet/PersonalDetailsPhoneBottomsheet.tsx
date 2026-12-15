import {useCallback} from 'react'
import {FormProvider, useForm} from 'react-hook-form'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {TextInputField} from '@/components/ui/forms/input/TextInputField'
import {FieldType} from '@/components/ui/forms/input/types'
import {Column} from '@/components/ui/layout/Column'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {useRemoveSecureItems} from '@/hooks/secureStorage/useRemoveSecureItems'
import {useSetSecureItem} from '@/hooks/secureStorage/useSetSecureItem'
import {devError} from '@/processes/development'
import {SecureItemKey} from '@/utils/secureStorage'

type PhoneForm = {phoneNumber: string}

export const PersonalDetailsPhoneBottomsheet = () => {
  const {close} = useBottomSheet()
  const form = useForm<PhoneForm>()
  const {item: secureUserPhone, isLoading} = useGetSecureItem(
    SecureItemKey.userPhone,
  )
  const setSecureUserPhone = useSetSecureItem()
  const deleteSecureUserPhone = useRemoveSecureItems()

  const savePhoneNumber = useCallback(
    ({phoneNumber}: PhoneForm) => {
      void setSecureUserPhone(SecureItemKey.userPhone, phoneNumber)
        .then(close)
        .catch(devError)
    },
    [setSecureUserPhone, close],
  )

  const deletePhoneNumber = useCallback(() => {
    void deleteSecureUserPhone([SecureItemKey.userPhone], true)
      .then(close)
      .catch(devError)
  }, [deleteSecureUserPhone, close])

  if (isLoading) {
    return <PleaseWait testID="PersonalDetailsPhoneBottomsheetPleaseWait" />
  }

  return (
    <FormProvider {...form}>
      <Box
        insetBottom="md"
        insetHorizontal="md">
        <Column gutter="lg">
          <TextInputField<PhoneForm, 'phoneNumber'>
            defaultValue={secureUserPhone ?? undefined}
            fieldType={FieldType.tel}
            hasClearButton={false}
            label="Telefoonnummer"
            name="phoneNumber"
            required
            testID="PersonalDetailsPhoneBottomsheetPhoneTextInputField"
          />
          <Column gutter="xl">
            <Button
              accessibilityHint="Dubbeltik om uw telefoonnummer op te slaan"
              label="Opslaan"
              onPress={form.handleSubmit(savePhoneNumber)}
              testID="PersonalDetailsPhoneBottomsheetSaveButton"
            />
            <Button
              accessibilityHint="Dubbeltik om uw telefoonnummer te verwijderen"
              label="Verwijderen"
              onPress={deletePhoneNumber}
              testID="PersonalDetailsPhoneBottomsheetDeleteButton"
              variant="tertiaryDestructive"
            />
          </Column>
        </Column>
      </Box>
    </FormProvider>
  )
}
