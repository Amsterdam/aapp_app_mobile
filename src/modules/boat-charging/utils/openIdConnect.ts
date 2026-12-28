import {Amplify} from 'aws-amplify'
import {
  autoSignIn,
  confirmResetPassword,
  confirmSignUp,
  fetchAuthSession,
  getCurrentUser,
  resendSignUpCode,
  resetPassword,
  signIn,
  signOut,
  signUp,
  type AuthSession,
  type AuthUser,
} from 'aws-amplify/auth'
import {type BoatChargingOIDCConfigResponse} from '@/modules/boat-charging/types'
import {fromUnixSeconds} from '@/utils/datetime/fromUnixSeconds'
import {diffSeconds} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export type BoatChargingOpenIdConnectTokens = {
  accessToken: string
  accessTokenExpirationInSeconds: number
  idToken?: string
  refreshToken?: string
  tokenType?: string
  username: string
}

const DEFAULT_ACCESS_TOKEN_EXPIRATION_IN_SECONDS = 3600

let configuredOpenIdConnectConfigKey: string | null = null

const initBoatChargingOpenIdConnectConfig = (
  config: BoatChargingOIDCConfigResponse,
) => {
  const openIdConnectConfigKey = `${config.user_pool_id}:${config.client_id}`

  if (configuredOpenIdConnectConfigKey === openIdConnectConfigKey) {
    return
  }

  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolClientId: config.client_id,
        userPoolId: config.user_pool_id,
      },
    },
  })

  configuredOpenIdConnectConfigKey = openIdConnectConfigKey
}

const getAccessTokenExpirationInSeconds = (
  accessTokenExpirationInSeconds?: number,
): number => {
  if (!accessTokenExpirationInSeconds) {
    return DEFAULT_ACCESS_TOKEN_EXPIRATION_IN_SECONDS
  }

  const secondsUntilExpiration = diffSeconds(
    toZonedDateTime(),
    fromUnixSeconds(accessTokenExpirationInSeconds),
    'trunc',
  )

  return Math.max(secondsUntilExpiration, 0)
}

const sessionFromAuthSession = (
  session: AuthSession,
  username: string,
): BoatChargingOpenIdConnectTokens => {
  const accessToken = session.tokens?.accessToken
  const idToken = session.tokens?.idToken

  return {
    accessToken: accessToken?.toString() ?? '',
    accessTokenExpirationInSeconds: getAccessTokenExpirationInSeconds(
      accessToken?.payload?.exp,
    ),
    idToken: idToken?.toString(),
    refreshToken: undefined,
    tokenType: 'Bearer',
    username,
  }
}

const getPreviousSession = async (
  config: BoatChargingOIDCConfigResponse,
  forceRefresh = false,
): Promise<BoatChargingOpenIdConnectTokens> => {
  const currentUser = await getCurrentOpenIdConnectUser(config).catch(
    () => null,
  )

  if (!currentUser?.signInDetails?.loginId) {
    return Promise.reject(new Error('No current user found'))
  }

  const session = await fetchAuthSession({forceRefresh})

  if (!session.tokens?.accessToken) {
    return Promise.reject(new Error('No access token found in session'))
  }

  return sessionFromAuthSession(session, currentUser.signInDetails.loginId)
}

export const getStoredOpenIdConnectSession = async (
  config: BoatChargingOIDCConfigResponse,
): Promise<BoatChargingOpenIdConnectTokens | null> =>
  getPreviousSession(config, false)

export const signInWithOpenIdConnect = async (
  username: string,
  password: string,
  config: BoatChargingOIDCConfigResponse,
): Promise<
  Or<
    {
      isSignedIn: true
      session: BoatChargingOpenIdConnectTokens
    },
    {
      isSignedIn: false
      nextStep: string
    }
  >
> => {
  initBoatChargingOpenIdConnectConfig(config)

  const {isSignedIn, nextStep} = await signIn({
    username,
    password,
    options: {
      authFlowType: 'USER_SRP_AUTH',
    },
  })

  if (!isSignedIn) {
    return {isSignedIn: false, nextStep: nextStep.signInStep}
  }

  const session = await fetchAuthSession()

  return {
    isSignedIn,
    session: sessionFromAuthSession(session, username),
  }
}

export const refreshOpenIdConnectAccessToken = async (
  config: BoatChargingOIDCConfigResponse,
): Promise<BoatChargingOpenIdConnectTokens> => getPreviousSession(config, true)

export const getCurrentOpenIdConnectUser = async (
  config: BoatChargingOIDCConfigResponse,
): Promise<AuthUser> => {
  initBoatChargingOpenIdConnectConfig(config)

  return getCurrentUser()
}

export const signOutFromOpenIdConnect = async (
  config: BoatChargingOIDCConfigResponse,
) => {
  initBoatChargingOpenIdConnectConfig(config)

  return signOut()
}

export const signUpWithOpenIdConnect = async (
  username: string,
  password: string,
  config: BoatChargingOIDCConfigResponse,
) => {
  initBoatChargingOpenIdConnectConfig(config)

  return signUp({
    username,
    password,
    options: {
      autoSignIn: {
        authFlowType: 'USER_SRP_AUTH',
      },
      userAttributes: {
        locale: 'nl',
      },
    },
  })
}

export const confirmSignUpWithOpenIdConnect = async (
  username: string,
  confirmationCode: string,
  config: BoatChargingOIDCConfigResponse,
) => {
  initBoatChargingOpenIdConnectConfig(config)

  return confirmSignUp({
    username,
    confirmationCode,
  })
}

export const resendSignUpCodeWithOpenIdConnect = async (
  username: string,
  config: BoatChargingOIDCConfigResponse,
) => {
  initBoatChargingOpenIdConnectConfig(config)

  return resendSignUpCode({
    username,
  })
}

export const autoSignInWithOpenIdConnect = async (
  config: BoatChargingOIDCConfigResponse,
) => {
  initBoatChargingOpenIdConnectConfig(config)

  return autoSignIn()
}

export const resetPasswordWithOpenIdConnect = async (
  username: string,
  config: BoatChargingOIDCConfigResponse,
) => {
  initBoatChargingOpenIdConnectConfig(config)

  return resetPassword({
    username,
  })
}

export const confirmResetPasswordWithOpenIdConnect = async (
  username: string,
  newPassword: string,
  confirmationCode: string,
  config: BoatChargingOIDCConfigResponse,
) => {
  initBoatChargingOpenIdConnectConfig(config)

  return confirmResetPassword({
    username,
    newPassword,
    confirmationCode,
  })
}
