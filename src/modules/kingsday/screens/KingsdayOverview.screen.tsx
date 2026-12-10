import {Screen} from '@/components/features/screen/Screen'
import {ExternalLinkButton} from '@/components/ui/buttons/ExternalLinkButton'
import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Title} from '@/components/ui/text/Title'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {KingsdayRouteName} from '@/modules/kingsday/routes'
import {RedirectKey} from '@/modules/redirects/exports/RedirectKey'
import {ServicesGrid} from '@/modules/service/exports/ServicesGrid'
import {ServiceModuleSource} from '@/modules/service/exports/types'
import {Survey} from '@/modules/survey/exports/Survey'

export const KingsdayOverviewScreen = () => (
  <Screen
    keyboardAware
    moduleAlertsSlug={ModuleSlug.kingsday}
    testID="KingsdayOverviewScreen">
    <Box
      insetHorizontal="sm"
      insetVertical="md">
      <Column gutter="lg">
        <Box insetHorizontal="sm">
          <Column gutter="xl">
            <Paragraph variant="intro">
              Bekijk praktische informatie voor Koningsdag op de kaart.
            </Paragraph>
          </Column>
        </Box>
        <ServicesGrid
          colorScheme="kingsday"
          detailsRouteName={KingsdayRouteName.details}
          source={ServiceModuleSource.kingsday}
        />
        <Box
          insetHorizontal="sm"
          insetVertical="no">
          <Column gutter="xl">
            <Column
              gutter="md"
              halign="start">
              <Title
                level="h3"
                text="Koningsdag in uw buurt"
              />
              <Paragraph>
                Bekijk op de website welke activiteiten er bij u in de buurt
                zijn.
              </Paragraph>
              <ExternalLinkButton
                label="Bekijk activiteiten in uw buurt"
                noPadding
                redirectKey={RedirectKey.kingsdayEvents}
                testID="KingsdayEventsButton"
                variant="tertiary"
              />
            </Column>
            <Column
              gutter="md"
              halign="start">
              <Title
                level="h3"
                text="Meer over Koningsdag in Amsterdam"
              />
              <Paragraph>
                Lees meer over veiligheid, verkeer, openbaar vervoer, varen,
                afval en evenementen tijdens Koningsdag. Bekijk alle informatie
                over Koningsdag
              </Paragraph>
              <ExternalLinkButton
                label="Meer informatie over koningsdag"
                noPadding
                redirectKey={RedirectKey.kingsday}
                testID="KingsdayMoreInfoButton"
                variant="tertiary"
              />
            </Column>
          </Column>
        </Box>
      </Column>
    </Box>
    <Survey entryPoint="kingsday-overview-info" />
  </Screen>
)
