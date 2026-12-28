import {skipToken} from '@reduxjs/toolkit/query'
import {useMemo} from 'react'
import {useGetServerTimeQuery} from '@/services/bridge.service'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {isLocalTimeSameAsServerTime} from '@/utils/datetime/isLocalTimeSameAsServerTime'
import {secondsToNanoseconds} from '@/utils/datetime/secondsToNanoseconds'
import {diffMilliseconds} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const REFRESH_INTERVAL_SECONDS = 30

type UseTimeDifferenceReturnType = {
  deviceNow: Temporal.ZonedDateTime
  differenceMS?: number
  differenceUtcOffset?: number
  isLoading: boolean
  isSameDay: boolean
  isSameTime: boolean
  serverNow?: Temporal.ZonedDateTime
  serverUtcOffset?: number
}

const DEFAULTS = {
  isSameTime: true,
  isSameDay: true,
  isLoading: false,
}

/**
 * Checks the device time and timezone, and matches it against the server time
 * @param skip Optional boolean to conditionally skip the query (and polling of query)
 * @returns
 */
export const useTimeDifference = (
  skip?: boolean,
  pollingInterval: number = REFRESH_INTERVAL_SECONDS * 1000,
) => {
  const {
    data: serverTime,
    isLoading,
    isError,
  } = useGetServerTimeQuery(skip ? skipToken : undefined, {
    pollingInterval,
  })

  return useMemo<UseTimeDifferenceReturnType>(() => {
    const deviceNow = toZonedDateTime()

    if (isLoading || isError || !serverTime) {
      return {...DEFAULTS, deviceNow, isLoading}
    }

    const serverNow = toZonedDateTime(serverTime)

    return {
      ...DEFAULTS,
      deviceNow,
      serverNow,
      differenceMS: diffMilliseconds(serverNow, deviceNow, 'trunc'),
      differenceUtcOffset:
        deviceNow.offsetNanoseconds / secondsToNanoseconds(60) -
        serverNow.offsetNanoseconds / secondsToNanoseconds(60),
      isSameTime: isLocalTimeSameAsServerTime(serverTime),
      isSameDay: compareDateTime(serverNow, deviceNow, 'day') === 0,
      serverUtcOffset: serverNow.offsetNanoseconds / secondsToNanoseconds(60),
      isLoading,
    }
  }, [isLoading, serverTime, isError])
}
