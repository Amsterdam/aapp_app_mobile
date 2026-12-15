import {useFormContext} from 'react-hook-form'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {SingleSelectable} from '@/components/ui/containers/SingleSelectable'
import {Column} from '@/components/ui/layout/Column'
import {Row} from '@/components/ui/layout/Row'
import {Phrase} from '@/components/ui/text/Phrase'
import {Title} from '@/components/ui/text/Title'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {useSetSecureItem} from '@/hooks/secureStorage/useSetSecureItem'
import {SecureItemKey} from '@/utils/secureStorage'

type FormValues = {
  email: string
  phone: string
}

export const UpdateDetailsBottomSheetContent = () => {
  const {close} = useBottomSheet()
  const setSecureItem = useSetSecureItem()
  const {item: storedPhone} = useGetSecureItem(SecureItemKey.userPhone)
  const {item: storedEmail} = useGetSecureItem(SecureItemKey.userEmail)
  const {watch} = useFormContext<FormValues>()

  const email = watch('email')
  const phone = watch('phone')

  const shouldSaveEmail = email !== storedEmail && !!email
  const shouldSavePhone = phone !== storedPhone && !!phone

  return (
    <Box>
      <Column gutter="md">
        <Title
          level="h4"
          text="Opgeslagen gegevens vervangen?"
        />
        <Column gutter="lg">
          {!!shouldSavePhone && (
            <>
              <Column gutter="no">
                <SingleSelectable>
                  <Phrase
                    accessible={false}
                    emphasis="strong">
                    Uw huidige telefoonnummer
                  </Phrase>
                  <Phrase accessible={false}>{storedPhone}</Phrase>
                </SingleSelectable>
              </Column>
              <Column gutter="no">
                <SingleSelectable>
                  <Phrase
                    accessible={false}
                    emphasis="strong">
                    Gebruikt telefoonnummer
                  </Phrase>
                  <Phrase accessible={false}>{phone}</Phrase>
                </SingleSelectable>
              </Column>
            </>
          )}
          {!!shouldSaveEmail && (
            <>
              <Column gutter="no">
                <SingleSelectable>
                  <Phrase
                    accessible={false}
                    emphasis="strong">
                    Uw huidige e-mailadres
                  </Phrase>
                  <Phrase accessible={false}>{storedEmail}</Phrase>
                </SingleSelectable>
              </Column>
              <Column gutter="no">
                <SingleSelectable>
                  <Phrase
                    accessible={false}
                    emphasis="strong">
                    Gebruikt e-mailadres
                  </Phrase>
                  <Phrase accessible={false}>{email}</Phrase>
                </SingleSelectable>
              </Column>
            </>
          )}
          <Row
            align="between"
            flex={1}
            gutter="md">
            <Button
              flex={1}
              label="Opslaan"
              onPress={() => {
                if (shouldSaveEmail) {
                  void setSecureItem(SecureItemKey.userEmail, email)
                }

                if (shouldSavePhone) {
                  void setSecureItem(SecureItemKey.userPhone, phone)
                }

                close()
              }}
              testID="UserBottomSheetUpdateDetailsSaveButton"
            />
            <Button
              flex={1}
              label="Niet nu"
              onPress={close}
              testID="UserBottomSheetUpdateDetailsCancelButton"
              variant="secondary"
            />
          </Row>
        </Column>
      </Column>
    </Box>
  )
}
