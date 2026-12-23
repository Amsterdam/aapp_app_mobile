import {skipToken} from '@reduxjs/toolkit/query'
import {useMemo} from 'react'
import {useCurrentParkingPermit} from '@/modules/parking/hooks/useCurrentParkingPermit'
import {useZoneByMachineQuery} from '@/modules/parking/service'
import type {ParkingAccountDetails} from '@/modules/parking/types'
import {getRemainingTimeBalance} from '@/modules/parking/utils/getRemainingTimeBalance'

export const useGetRemainingBalance = (
  parkingAccount: ParkingAccountDetails | undefined,
  startTime?: Temporal.ZonedDateTime,
  endTime?: Temporal.ZonedDateTime,
  originalEndTime?: Temporal.ZonedDateTime,
  parkingMachineId?: string,
  cost?: number,
) => {
  const currentPermit = useCurrentParkingPermit()
  const {data: parkingMachine} = useZoneByMachineQuery(
    parkingMachineId
      ? {machineId: parkingMachineId, report_code: currentPermit?.report_code}
      : skipToken,
  )

  const remainingTimeBalance = useMemo(() => {
    if (originalEndTime) {
      return (
        (getRemainingTimeBalance(
          currentPermit.time_balance,
          startTime,
          endTime,
          parkingMachine,
          currentPermit.can_select_zone,
        ) ?? 0) -
        (getRemainingTimeBalance(
          0,
          startTime,
          originalEndTime,
          parkingMachine,
          currentPermit.can_select_zone,
        ) ?? 0)
      )
    } else {
      return getRemainingTimeBalance(
        currentPermit.time_balance,
        startTime,
        endTime,
        parkingMachine,
        currentPermit.can_select_zone,
      )
    }
  }, [
    currentPermit.can_select_zone,
    currentPermit.time_balance,
    endTime,
    originalEndTime,
    parkingMachine,
    startTime,
  ])

  const remainingWalletBalance = useMemo(
    () =>
      cost && typeof parkingAccount?.wallet?.balance === 'number'
        ? parkingAccount?.wallet?.balance - cost
        : (parkingAccount?.wallet?.balance ?? undefined),
    [cost, parkingAccount?.wallet?.balance],
  )

  return {remainingTimeBalance, remainingWalletBalance}
}
