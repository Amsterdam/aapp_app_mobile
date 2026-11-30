import {FormProvider, useForm} from 'react-hook-form'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {EmailTextInputField} from '@/components/ui/forms/input/EmailTextInputField'
import {Column} from '@/components/ui/layout/Column'
import {useSecureUserEmail} from '@/modules/user/hooks/useSecureUserEmail'

type EmailForm = {emailAddress: string}

export const PersonalDetailsEmailBottomsheet = () => {
  const {close} = useBottomSheet()
  const form = useForm<EmailForm>()
  const {secureUserEmail, isLoading, saveEmailAddress, deleteEmailAddress} =
    useSecureUserEmail()

  if (isLoading) {
    return <PleaseWait testID="PersonalDetailsEmailBottomsheetPleaseWait" />
  }

  return (
    <FormProvider {...form}>
      <Box
        insetBottom="md"
        insetHorizontal="md">
        <Column gutter="lg">
          <EmailTextInputField<'emailAddress'>
            defaultValue={secureUserEmail}
            hasClearButton={false}
            name="emailAddress"
            required
            testID="PersonalDetailsEmailBottomsheetEmailTextInputField"
          />
          <Column gutter="xl">
            <Button
              label="Opslaan"
              onPress={form.handleSubmit(({emailAddress}) =>
                saveEmailAddress(emailAddress, close),
              )}
              testID="PersonalDetailsEmailBottomsheetSaveButton"
            />
            <Button
              label="Verwijderen"
              onPress={() => {
                deleteEmailAddress(close)
              }}
              testID="PersonalDetailsEmailBottomsheetDeleteButton"
              variant="tertiaryDestructive"
            />
          </Column>
        </Column>
      </Box>
    </FormProvider>
  )
}
