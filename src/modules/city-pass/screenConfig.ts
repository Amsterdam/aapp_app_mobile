import {TransitionPresets} from '@react-navigation/stack'
import {StackNavigationRoutes} from '@/app/navigation/types'
import {CityPassDetailsHeaderButton} from '@/modules/city-pass/components/CityPassDetailsHeaderButton'
import {
  CityPassRouteName,
  type ModuleStackParams,
} from '@/modules/city-pass/routes'
import {BudgetScreen} from '@/modules/city-pass/screens/Budget.screen'
import {CityPassBlockPassScreen} from '@/modules/city-pass/screens/CityPassBlockPass.screen'
import {CityPassDetailsScreen} from '@/modules/city-pass/screens/CityPassDetails.screen'
import {CityPassesScreen} from '@/modules/city-pass/screens/CityPasses.screen'
import {CityPassIntroScreen} from '@/modules/city-pass/screens/CityPassIntro.screen'
import {DashboardScreen} from '@/modules/city-pass/screens/Dashboard.screen'
import {LoginStepsScreen} from '@/modules/city-pass/screens/LoginSteps.screen'
import {LogoutScreen} from '@/modules/city-pass/screens/Logout.screen'
import {NoCityPassScreen} from '@/modules/city-pass/screens/NoCityPass.screen'
import {SecurityCodeScreen} from '@/modules/city-pass/screens/SecurityCode.screen'

export type CityPassScreenConfigRoutes =
  | CityPassRouteName.cityPassBlockPass
  | CityPassRouteName.budget
  | CityPassRouteName.dashboard
  | CityPassRouteName.cityPassDetails
  | CityPassRouteName.cityPassLogout
  | CityPassRouteName.cityPasses
  | CityPassRouteName.securityCode

export type CityPassLoggedOutScreenConfigRoutes =
  | CityPassRouteName.login
  | CityPassRouteName.loginSteps
  | CityPassRouteName.noCityPass

export const screenConfig: StackNavigationRoutes<
  ModuleStackParams,
  CityPassScreenConfigRoutes
> = {
  [CityPassRouteName.dashboard]: {
    component: DashboardScreen,
    name: CityPassRouteName.dashboard,
    options: {
      headerTitle: 'Stadspas',
      headerShown: false,
    },
  },
  [CityPassRouteName.cityPassDetails]: {
    component: CityPassDetailsScreen,
    name: CityPassRouteName.cityPassDetails,
    options: {
      headerTitle: 'Stadspas',
      SideComponent: CityPassDetailsHeaderButton,
    },
  },
  [CityPassRouteName.budget]: {
    component: BudgetScreen,
    name: CityPassRouteName.budget,
    options: {
      headerShown: false,
    },
  },

  [CityPassRouteName.cityPassLogout]: {
    component: LogoutScreen,
    name: CityPassRouteName.cityPassLogout,
    options: {
      headerTitle: 'Uitloggen',
    },
  },
  [CityPassRouteName.cityPasses]: {
    component: CityPassesScreen,
    name: CityPassRouteName.cityPasses,
    options: {
      headerTitle: 'Stadspas tonen',
      ...TransitionPresets.ModalFadeTransition,
    },
  },
  [CityPassRouteName.securityCode]: {
    component: SecurityCodeScreen,
    name: CityPassRouteName.securityCode,
    options: {
      headerShown: false,
    },
  },
  [CityPassRouteName.cityPassBlockPass]: {
    component: CityPassBlockPassScreen,
    name: CityPassRouteName.cityPassBlockPass,
    options: {
      headerTitle: 'Pas blokkeren',
    },
  },
}

export const screenConfigLoggedOut: StackNavigationRoutes<
  ModuleStackParams,
  CityPassLoggedOutScreenConfigRoutes
> = {
  [CityPassRouteName.login]: {
    component: CityPassIntroScreen,
    name: CityPassRouteName.login,
    options: {
      headerTitle: 'Stadspas',
    },
  },
  [CityPassRouteName.loginSteps]: {
    component: LoginStepsScreen,
    name: CityPassRouteName.loginSteps,
    options: {
      headerTitle: 'Inloggen',
    },
  },
  [CityPassRouteName.noCityPass]: {
    component: NoCityPassScreen,
    name: CityPassRouteName.noCityPass,
    options: {
      headerTitle: 'Stadspas',
    },
  },
}
