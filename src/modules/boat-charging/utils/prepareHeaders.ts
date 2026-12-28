import {
  selectBoatChargingAccessToken,
  selectBoatChargingAccessTokenExpiration,
} from '@/modules/boat-charging/slice'
import {refreshAccessToken} from '@/modules/boat-charging/utils/refreshAccessToken'
import {PrepareHeaders} from '@/services/types'
import type {RootState} from '@/store/types/rootState'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {tryToZonedDateTime} from '@/utils/datetime/tryToZonedDateTime'

export const prepareHeaders: PrepareHeaders = async (
  headers,
  {dispatch, getState},
) => {
  const state = getState() as RootState

  let accessToken = selectBoatChargingAccessToken(state)

  const accessTokenExpiration = selectBoatChargingAccessTokenExpiration(state)
  const expiration = tryToZonedDateTime(accessTokenExpiration)

  const nowPlusMinute = addDateTime(toZonedDateTime(), 1, 'minute')

  const shouldRefresh =
    Boolean(accessToken) &&
    expiration !== null &&
    compareDateTime(expiration, nowPlusMinute) < 0

  if (shouldRefresh) {
    const newAccessToken = await refreshAccessToken(dispatch, state, () => null)

    accessToken = newAccessToken
  }

  if (accessToken) {
    headers.set('Access-Token', accessToken)
  }

  return headers
}
