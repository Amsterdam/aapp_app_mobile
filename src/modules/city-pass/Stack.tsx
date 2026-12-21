import {createStackNavigator} from '@/app/navigation/createStackNavigator'
import {RootStackParams} from '@/app/navigation/types'
import {useScreenOptions} from '@/app/navigation/useScreenOptions'
import {usePendingScreen} from '@/hooks/navigation/usePendingScreen'
import {useSelector} from '@/hooks/redux/useSelector'
import {useAccessCodeGate} from '@/modules/access-code/exports/useAccessCodeGate'
import {CityPassRouteName} from '@/modules/city-pass/routes'
import {
  screenConfig,
  screenConfigLoggedOut,
  type CityPassScreenConfigRoutes,
} from '@/modules/city-pass/screenConfig'
import {CityPassForgotAccessCodeScreen} from '@/modules/city-pass/screens/CityPassForgotAccessCode.screen'
import {LoginStepsScreen} from '@/modules/city-pass/screens/LoginSteps.screen'
import {selectIsCityPassOwnerRegistered} from '@/modules/city-pass/slice'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {sortEntriesByKeyFirst} from '@/utils/sort/sortEntriesByKeyFirst'

const Stack = createStackNavigator<RootStackParams>()

export const ModuleStack = () => {
  const screenOptions = useScreenOptions()
  const isCityPassOwnerRegistered = useSelector(selectIsCityPassOwnerRegistered)

  const pendingScreen = usePendingScreen<CityPassScreenConfigRoutes>()
  const screenConfigPendingFirst = sortEntriesByKeyFirst(
    Object.entries(screenConfig),
    pendingScreen,
  )

  const accessCodeGate = useAccessCodeGate(Stack, ModuleSlug['city-pass'], {
    loginSteps: {
      [CityPassRouteName.loginSteps]: {
        component: LoginStepsScreen,
        name: CityPassRouteName.loginSteps,
        options: {headerTitle: 'Inloggen'},
      },
    },
    forgotCodeScreen: {
      name: CityPassRouteName.forgotAccessCode,
      component: CityPassForgotAccessCodeScreen,
      options: {
        headerTitle: 'Toegangscode vergeten',
      },
    },
  })

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {isCityPassOwnerRegistered ? (
        accessCodeGate(
          screenConfigPendingFirst.map(([key, route]) => (
            <Stack.Screen
              key={key}
              {...route}
            />
          )),
        )
      ) : (
        <>
          {Object.entries(screenConfigLoggedOut).map(([key, route]) => (
            <Stack.Screen
              key={key}
              {...route}
            />
          ))}
        </>
      )}
    </Stack.Navigator>
  )
}
