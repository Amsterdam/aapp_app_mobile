import {useCallback} from 'react'
import {NavigationProps} from '@/app/navigation/types'
import {Screen} from '@/components/features/screen/Screen'
import {Button} from '@/components/ui/buttons/Button'
import {TopTaskButton} from '@/components/ui/buttons/TopTaskButton'
import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {Title} from '@/components/ui/text/Title'
import {useOpenRedirect} from '@/hooks/linking/useOpenRedirect'
import {AutomaticLogoutAlert} from '@/modules/city-pass/components/AutomaticLogoutAlert'
import {PassOwners} from '@/modules/city-pass/components/PassOwners'
import {aboutBlocks} from '@/modules/city-pass/constants'
import {useGetCityPasses} from '@/modules/city-pass/hooks/useGetCityPasses'
import {CityPassRouteName} from '@/modules/city-pass/routes'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {BottomSheetSurvey} from '@/modules/survey/exports/BottomSheetSurvey'
import {Survey} from '@/modules/survey/exports/Survey'

type Props = NavigationProps<CityPassRouteName.dashboard>

export const DashboardScreen = ({navigation}: Props) => {
  const logout = useCallback(() => {
    navigation.navigate(CityPassRouteName.cityPassLogout)
  }, [navigation])
  const {openRedirect} = useOpenRedirect()

  const {cityPasses} = useGetCityPasses()

  return (
    <Screen
      bottomSheet={<BottomSheetSurvey testID="CityPassSurveyBottomSheet" />}
      hasStickyAlert
      keyboardAware
      moduleAlertsSlug={ModuleSlug['city-pass']}
      testID="CityPassDashboardScreen">
      <AutomaticLogoutAlert />
      <PassOwners logout={logout} />
      {cityPasses?.length !== 0 && (
        <>
          <Box
            insetHorizontal="md"
            insetVertical="xl"
            variant="cityPass">
            <Column gutter="lg">
              <Title
                color="inverse"
                text="Over de Stadspas"
              />
              {aboutBlocks.map(({icon, title, text, testID, redirectKey}) => (
                <TopTaskButton
                  icon={icon}
                  isExternalLink
                  key={title}
                  onPress={() => openRedirect(redirectKey)}
                  testID={testID}
                  text={text}
                  title={title}
                  variant="transparentInverse"
                />
              ))}
            </Column>
          </Box>
          <Box
            insetBottom="md"
            insetHorizontal="md"
            insetTop="xl">
            <Button
              label="Uitloggen"
              onPress={logout}
              testID="CityPassLogoutButton"
              variant="secondary"
            />
          </Box>
        </>
      )}
      <Survey entryPoint="city-pass-info" />
    </Screen>
  )
}
