import {Screen} from '@/components/features/screen/Screen'
import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {BurningGuide} from '@/modules/burning-guide/components/BurningGuide'
import {BurningGuideAddress} from '@/modules/burning-guide/components/BurningGuideAddress'
import {BurningGuideInfoButtons} from '@/modules/burning-guide/components/BurningGuideInfoButtons'
import {BurningGuideNotificationToggleBox} from '@/modules/burning-guide/components/BurningGuideNotificationToggleBox'
import {ModuleSlug} from '@/modules/generated/slugs.generated'

export const BurningGuideScreen = () => (
  <Screen
    moduleAlertsSlug={ModuleSlug['burning-guide']}
    testID="BurningGuideScreen">
    <Column
      grow={1}
      gutter="xl">
      <Box
        insetBottom="no"
        insetHorizontal="md"
        insetTop="md">
        <Column gutter="xl">
          <BurningGuideAddress />
          <BurningGuide />
        </Column>
      </Box>
      <BurningGuideNotificationToggleBox />
      <BurningGuideInfoButtons />
    </Column>
  </Screen>
)
