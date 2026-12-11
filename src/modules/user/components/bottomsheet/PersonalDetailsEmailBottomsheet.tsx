import {useCallback} from 'react'
import {FormProvider, useForm} from 'react-hook-form'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {EmailTextInputField} from '@/components/ui/forms/input/EmailTextInputField'
import {Column} from '@/components/ui/layout/Column'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {useRemoveSecureItems} from '@/hooks/secureStorage/useRemoveSecureItems'
import {useSetSecureItem} from '@/hooks/secureStorage/useSetSecureItem'
import {devError} from '@/processes/development'
import {SecureItemKey} from '@/utils/secureStorage'

type EmailForm = {emailAddress: string}

export const PersonalDetailsEmailBottomsheet = () => {
  const {close} = useBottomSheet()
  const form = useForm<EmailForm>()
  const {item: secureUserEmail, isLoading} = useGetSecureItem(
    SecureItemKey.userEmail,
  )
  const setSecureUserEmail = useSetSecureItem()
  const deleteSecureUserEmail = useRemoveSecureItems()

  const saveEmailAddress = useCallback(
    ({emailAddress}: EmailForm) => {
      void setSecureUserEmail(SecureItemKey.userEmail, emailAddress)
        .then(close)
        .catch(devError)
    },
    [setSecureUserEmail, close],
  )

  const deleteEmailAddress = useCallback(() => {
    void deleteSecureUserEmail([SecureItemKey.userEmail], true)
      .then(close)
      .catch(devError)
  }, [deleteSecureUserEmail, close])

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
              accessibilityHint="Dubbeltik om uw e-mailadres op te slaan"
              label="Opslaan"
              onPress={form.handleSubmit(saveEmailAddress)}
              testID="PersonalDetailsEmailBottomsheetSaveButton"
            />
            <Button
              accessibilityHint="Dubbeltik om uw e-mailadres te verwijderen"
              label="Verwijderen"
              onPress={deleteEmailAddress}
              testID="PersonalDetailsEmailBottomsheetDeleteButton"
              variant="tertiaryDestructive"
            />
          </Column>
        </Column>
      </Box>
    </FormProvider>
  )
}
