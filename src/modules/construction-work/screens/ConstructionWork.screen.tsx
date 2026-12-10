import {Screen} from '@/components/features/screen/Screen'
import {Projects} from '@/modules/construction-work/components/projects/Projects'
import {ModuleSlug} from '@/modules/generated/slugs.generated'

export const ConstructionWorkScreen = () => (
  <Screen
    moduleAlertsSlug={ModuleSlug['construction-work']}
    scroll={false}
    testID="ConstructionWorkScreen"
    withBottomInset={false}
    withLeftInset={false}
    withRightInset={false}>
    <Projects />
  </Screen>
)
