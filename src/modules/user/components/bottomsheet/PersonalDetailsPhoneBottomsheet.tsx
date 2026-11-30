import {FormProvider, useForm} from 'react-hook-form'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {TextInputField} from '@/components/ui/forms/input/TextInputField'
import {FieldType} from '@/components/ui/forms/input/types'
import {Column} from '@/components/ui/layout/Column'
import {useSecureUserPhone} from '@/modules/user/hooks/useSecureUserPhone'

type PhoneForm = {phoneNumber: string}

export const PersonalDetailsPhoneBottomsheet = () => {
  const {close} = useBottomSheet()
  const form = useForm<PhoneForm>()
  const {secureUserPhone, isLoading, savePhoneNumber, deletePhoneNumber} =
    useSecureUserPhone()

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
            defaultValue={secureUserPhone}
            fieldType={FieldType.tel}
            hasClearButton={false}
            label="Telefoonnummer"
            name="phoneNumber"
            required
            testID="PersonalDetailsPhoneBottomsheetPhoneTextInputField"
          />
          <Column gutter="xl">
            <Button
              label="Opslaan"
              onPress={form.handleSubmit(({phoneNumber}) =>
                savePhoneNumber(phoneNumber, close),
              )}
              testID="PersonalDetailsPhoneBottomsheetSaveButton"
            />
            <Button
              label="Verwijderen"
              onPress={() => deletePhoneNumber(close)}
              testID="PersonalDetailsPhoneBottomsheetDeleteButton"
              variant="tertiaryDestructive"
            />
          </Column>
        </Column>
      </Box>
    </FormProvider>
  )
}
