import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {List} from '@/components/ui/text/list/List'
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
        Uw gegevens worden opgeslagen in de app op uw apparaat. U kunt uw
        gegevens altijd wijzigen of verwijderen.
      </Paragraph>
      <List
        items={[
          'Adres gebruiken we om de juiste informatie te laten zien, zoals afval regels. Bij meldingen voor uw adres slaan we het adres ook op in ons systeem. Verwijdert u het adres uit de app, dan verwijderen we het daar ook.',
          'E-mailadres en telefoonnummer kunnen automatisch worden ingevuld in formulieren. Ze worden pas meegestuurd als u het formulier verstuurt.',
        ]}
        testID="PersonalDetailsPrivacyBottomsheetList"
      />
    </Column>
  </Box>
)
