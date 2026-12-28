import {Screen} from '@/components/features/screen/Screen'
import {ExternalLinkButton} from '@/components/ui/buttons/ExternalLinkButton'
import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Title} from '@/components/ui/text/Title'
import {RedirectKey} from '@/modules/redirects/exports/RedirectKey'

export const NoCityPassScreen = () => (
  <Screen testID="CityPassNoCityPassScreen">
    <Box>
      <Column gutter="lg">
        <Column gutter="md">
          <Title text="Je hebt geen Stadspas" />
          <Paragraph>
            De Stadspas is voor Amsterdammers met een laag inkomen en weinig
            vermogen. Bekijk of je recht hebt op een Stadspas.
          </Paragraph>
        </Column>
        <ExternalLinkButton
          label="Stadspas aanvragen"
          redirectKey={RedirectKey.cityPassRequest}
          testID="CityPassNoCityPassRequestButton"
          variant="secondary"
        />
      </Column>
    </Box>
  </Screen>
)
