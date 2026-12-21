import {
  selectAccessTokenExpiration,
  selectRefreshTokenExpiration,
} from '@/modules/city-pass/slice'
import {refreshTokens} from '@/modules/city-pass/utils/refreshTokens'
import {PrepareHeaders} from '@/services/types'
import {type RootState} from '@/store/types/rootState'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {getSecureItem, SecureItemKey} from '@/utils/secureStorage'

export const prepareHeaders: PrepareHeaders = async (
  headers,
  {dispatch, getState},
) => {
  const state = getState() as RootState
  const accessTokenExpiration = toZonedDateTime(
    selectAccessTokenExpiration(state),
  )
  const refreshTokenExpiration = toZonedDateTime(
    selectRefreshTokenExpiration(state),
  )

  let accessToken = await getSecureItem(SecureItemKey.cityPassAccessToken)

  const nowPlusMinute = addDateTime(toZonedDateTime(), 1, 'minute')

  if (
    compareDateTime(accessTokenExpiration, nowPlusMinute) < 0 ||
    compareDateTime(refreshTokenExpiration, nowPlusMinute) < 0
  ) {
    const {accessToken: newAccessToken} = await refreshTokens(dispatch)

    accessToken = newAccessToken
  }

  if (accessToken) {
    headers.set('Access-Token', accessToken)
  }

  return headers
}
