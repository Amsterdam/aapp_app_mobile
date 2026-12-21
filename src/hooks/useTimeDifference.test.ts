import {skipToken} from '@reduxjs/toolkit/query'
import {renderHook} from '@testing-library/react-native'
import {useTimeDifference} from '@/hooks/useTimeDifference'
import {useGetServerTimeQuery} from '@/services/bridge.service'
import {isLocalTimeSameAsServerTime} from '@/utils/datetime/isLocalTimeSameAsServerTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

jest.mock('@/services/bridge.service', () => ({
  useGetServerTimeQuery: jest.fn(),
}))

jest.mock('@/utils/datetime/isLocalTimeSameAsServerTime', () => ({
  isLocalTimeSameAsServerTime: jest.fn(),
}))

const useGetServerTimeQueryMock = jest.mocked(useGetServerTimeQuery)

const mockedIsLocalTimeSameAsServerTime = jest.mocked(
  isLocalTimeSameAsServerTime,
)

describe('useTimeDifference', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-08-20T10:15:00Z'))
    mockedIsLocalTimeSameAsServerTime.mockReturnValue(true)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each([{isError: true}, {isLoading: true}])(
    'returns defaults when the query is %p',
    props => {
      const deviceNow = toZonedDateTime()

      useGetServerTimeQueryMock.mockReturnValue(props as never)

      const {result} = renderHook(() => useTimeDifference())

      expect(result.current).toEqual({
        deviceNow,
        isSameDay: true,
        isSameTime: true,
        isLoading: props.isLoading,
      })
      expect(useGetServerTimeQueryMock).toHaveBeenCalledWith(undefined, {
        pollingInterval: 30000,
      })
    },
  )

  it.each([undefined, null])(
    'returns defaults when server time is %p',
    serverTime => {
      const deviceNow = toZonedDateTime()

      useGetServerTimeQueryMock.mockReturnValue({
        data: serverTime,
        isError: false,
        isLoading: false,
      } as never)

      const {result} = renderHook(() => useTimeDifference(false))

      expect(result.current).toEqual({
        deviceNow,
        isSameDay: true,
        isSameTime: true,
        isLoading: false,
      })
      expect(mockedIsLocalTimeSameAsServerTime).not.toHaveBeenCalled()
    },
  )

  it('returns the computed difference and offsets for a valid server time', () => {
    jest.setSystemTime(new Date('2026-08-21T00:15:00Z'))
    const deviceNow = toZonedDateTime()
    const serverTime = '2026-08-20T10:15:00+02:00'
    const serverNow = toZonedDateTime(serverTime)

    useGetServerTimeQueryMock.mockReturnValue({
      data: serverTime,
      isError: false,
      isLoading: false,
    } as never)

    mockedIsLocalTimeSameAsServerTime.mockReturnValue(false)

    const {result} = renderHook(() => useTimeDifference())

    expect(result.current).toEqual({
      deviceNow,
      differenceMS: 16 * 60 * 60 * 1000,
      differenceUtcOffset: 0,
      isSameDay: false,
      isSameTime: false,
      serverNow,
      serverUtcOffset: 120,
      isLoading: false,
    })

    expect(mockedIsLocalTimeSameAsServerTime).toHaveBeenCalledWith(serverTime)
  })

  it('passes skipToken and a custom polling interval when skipping is enabled', () => {
    renderHook(() => useTimeDifference(true, 0))

    expect(useGetServerTimeQueryMock).toHaveBeenCalledWith(skipToken, {
      pollingInterval: 0,
    })
  })

  it('accepts an undefined skip flag and keeps the query active', () => {
    renderHook(() => useTimeDifference(undefined))

    expect(useGetServerTimeQueryMock).toHaveBeenCalledWith(undefined, {
      pollingInterval: 30000,
    })
  })
})
