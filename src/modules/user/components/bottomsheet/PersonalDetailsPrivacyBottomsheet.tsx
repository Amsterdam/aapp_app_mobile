import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Title} from '@/components/ui/text/Title'

export const PersonalDetailsPrivacyBottomsheet = () => (
  <Box
    insetBottom="md"
    insetHorizontal="md">
    <Column gutter="lg">
      <Title
        level="h4"
        text="Zo gebruiken we uw gegevens"
      />
      <Paragraph>
        Uw adres, e-mailadres en telefoonnummer staat alleen in de app op uw
        apparaat. U kunt uw gegeven altijd wijzigen of verwijderen.
      </Paragraph>
    </Column>
  </Box>
)
