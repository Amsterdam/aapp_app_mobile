import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {SingleSelectable} from '@/components/ui/containers/SingleSelectable'
import {Column} from '@/components/ui/layout/Column'
import {Row} from '@/components/ui/layout/Row'
import {Phrase} from '@/components/ui/text/Phrase'
import {Title} from '@/components/ui/text/Title'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {SecureItemKey} from '@/utils/secureStorage'

type Props = {
  callback: () => void
}

export const PrefillDetailsBottomSheetContent = ({callback}: Props) => {
  const {close} = useBottomSheet()
  const {item: storedPhone} = useGetSecureItem(SecureItemKey.userPhone)
  const {item: storedEmail} = useGetSecureItem(SecureItemKey.userEmail)

  return (
    <Box>
      <Column gutter="md">
        <Title
          level="h4"
          text="Wilt uw deze opgeslagen gegevens gebruiken?"
        />
        <Column gutter="lg">
          {!!storedPhone && (
            <Column gutter="no">
              <SingleSelectable>
                <Phrase
                  accessible={false}
                  emphasis="strong">
                  Telefoonnummer
                </Phrase>
                <Phrase accessible={false}>{storedPhone}</Phrase>
              </SingleSelectable>
            </Column>
          )}
          {!!storedEmail && (
            <Column gutter="no">
              <SingleSelectable>
                <Phrase
                  accessible={false}
                  emphasis="strong">
                  E-mailadres
                </Phrase>
                <Phrase accessible={false}>{storedEmail}</Phrase>
              </SingleSelectable>
            </Column>
          )}
          <Row
            align="between"
            flex={1}
            gutter="md">
            <Button
              flex={1}
              label="Ja, invullen"
              onPress={() => {
                callback()
                close()
              }}
              testID="UserBottomSheetPrefillDetailsPrefillButton"
            />
            <Button
              flex={1}
              label="Nee, bedankt"
              onPress={close}
              testID="UserBottomSheetPrefillDetailsCancelButton"
              variant="secondary"
            />
          </Row>
        </Column>
      </Column>
    </Box>
  )
}
