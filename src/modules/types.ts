import type {
  NavigationState,
  PartialState,
  PathConfigMap,
} from '@react-navigation/native'
import type {StackNavigationOptions} from '@react-navigation/stack'
import type {RootStackParams, RouteProp} from '@/app/navigation/types'
import type {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import type {
  SvgIconName,
  SvgIconVariantConfig,
} from '@/components/ui/media/svgIcons'
import type {ReduxDispatch} from '@/hooks/redux/types'
import type {ModuleSlug} from '@/modules/generated/slugs.generated'
import type {CustomDimensionKeys} from '@/processes/piwik/types'
import type {ReduxConfig} from '@/store/types/reduxConfig'
import type {RootState} from '@/store/types/rootState'
import type {Theme} from '@/themes/themes'
import type {PushNotification} from '@/types/notification'

/**
 * The config properties that are shared between core and non-core modules.
 */
export type CoreModuleConfig<Slug extends ModuleSlug = ModuleSlug> = {
  /**
   * The module's deeplink configuration.
   * @see https://reactnavigation.org/docs/configuring-links
   */
  linking?: PathConfigMap<RootStackParams>
  /**
   * The log dimension to log the enabled state of this module
   */
  logDimension?: CustomDimensionKeys
  /**
   * The highlight color for the module.
   */
  moduleHighlightColor?: keyof Theme['color']['module']['highlight']
  /**
   * The title color for the module.
   */
  moduleTitleColor?: keyof Theme['color']['text']
  /**
   * The module’s route name.
   * @see https://reactnavigation.org/docs/stack-navigator/#api-definition
   */
  name?: string
  /**
   * Configuration used to initialize the Redux state
   */
  reduxConfigs?: ReduxConfig[]
  /**
   * The module’s screen options.
   * @see https://reactnavigation.org/docs/stack-navigator/#options
   */
  screenOptions?:
    | StackNavigationOptions
    | ((props: {
        navigation: unknown
        route: RouteProp<ModuleSlug>
      }) => StackNavigationOptions)
  /**
   * A unique human-readable identifier for the module.
   */
  slug: Slug
}

/**
 * The client part of a non-core module’s configuration.
 */
export type ModuleClientConfig<
  PushNotificationData extends Record<string, unknown> = Record<
    string,
    unknown
  >,
  Icons extends SvgIconVariantConfig | void = void,
  Slug extends ModuleSlug = ModuleSlug,
> = CoreModuleConfig<Slug> & {
  /**
   * If true, the user is not allowed to disable the module in the settings.
   */
  alwaysEnabled?: boolean
  /**
   * Determines whether the module should be excluded from the home screen and settings screen.
   */
  excludeFromHome?: boolean
  /**
   * Extra text to show in the AddressSwitchSaveMyAddress component when shown from this module. This is used to provide extra context to the user about why they should save their address.
   */
  extraSaveAddressText?: string
  /**
   * Module specific icons.
   */
  icons?: Icons
  /**
   * The route to navigate to when the user wants to log in. This can be either a direct route name or an array with the route name and params.
   * Should be passed an object with the screen name when the login screen is in the module's navigation stack, for example: {screen: 'Login'}.
   * When navigating to another module, an array should be passed where the first param is the module slug and the second param is an object with the screen name and params to navigate to.
   */
  loginRoute?:
    | RootStackParams[Slug]
    | [keyof RootStackParams, RootStackParams[Slug]]
  /**
   * Function to call the logout logic of the module.
   */
  logout?: (dispatch: ReduxDispatch, state: RootState) => Promise<boolean>
  /**
   * Function to call when user pressed on a push-notification
   * @param notification Push notification
   * @param dispatch Redux dispatch function
   */
  onNotificationEvent?: (
    notification: PushNotification<PushNotificationData>,
    dispatch: ReduxDispatch,
  ) => void
  /**
   * Before a user deeplinks into the app, this function can be used to run side-effects before navigation.
   * When finished, it returns the (optionally modified) navigation state to navigate to.
   * @param state The current navigation state
   * @param dispatch The Redux dispatch function
   * @param storeState A function to get the current Redux store state
   * @returns The modified navigation state
   */
  postProcessLinking?: (
    state: PartialState<NavigationState>,
    dispatch?: ReduxDispatch,
    storeState?: () => RootState,
  ) => PartialState<NavigationState>
  /**
   * Determines whether the module requires authorization to be accessed.
   */
  requiresAuthorization?: boolean
  /**
   * Derives a path into the modules handled by linking from notification context.
   **/
  resolvePathFromNotification?: (
    notification: PushNotification<PushNotificationData>,
    isPushNotificationDeeplink: boolean,
  ) => string | undefined
  /**
   * Function to call the unregister logic of the module.
   */
  unregister?: (dispatch: ReduxDispatch, state: RootState) => Promise<boolean>
}

/**
 * The server part of a module’s configuration.
 */
export type ModuleServerConfig = {
  /**
   * Module specific maintenance- or status alerts
   */
  alerts?: Array<ModuleAlert>
  description: string
  /**
   * The name of the icon to show for the module.
   * @deprecated use `iconPath` instead, which allows modules to provide their own custom icons. The `icon` property will still be used as a fallback for older app versions that do not yet handle iconPath.
   */
  icon: SvgIconName
  iconPath: string
  /**
   * The reason why the module is not available in all app versions.
   */
  moduleAppReason: string | null
  moduleButtonLabel: string | null
  moduleFallbackUrl: string | null
  moduleSlug: ModuleSlug
  /**
   * The reason why the module is not available in the current app version.
   */
  releaseAppReason: string | null
  releaseButtonLabel: string | null
  releaseFallbackUrl: string | null
  status: ModuleStatus
  title: string
  version: string
}

export type ModuleAlert = {
  body?: string
  title: string
  type: Extract<AlertVariant, 'information' | 'warning'> //TODO: check
  url?: string
  urlLabel?: string
}

export enum ModuleStatus {
  active = 1,
  inactive = 0,
}

export type Module = ModuleServerConfig & ModuleClientConfig
