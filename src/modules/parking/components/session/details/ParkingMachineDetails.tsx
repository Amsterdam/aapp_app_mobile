import {skipToken} from '@reduxjs/toolkit/query'
import {useMemo} from 'react'
import {ExternalLinkButton} from '@/components/ui/buttons/ExternalLinkButton'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {MetaDataCard} from '@/components/ui/MetaDataCard'
import {Phrase} from '@/components/ui/text/Phrase'
import {useGetGoogleMapsDirectionsUrl} from '@/hooks/useGetGoogleMapsDirectionsUrl'
import type {ParkingSessionProps} from '@/modules/parking/components/session/details/ParkingSessionDetails'
import {
  useParkingMachinesQuery,
  useZoneByMachineQuery,
} from '@/modules/parking/service'
import {getParkingMachineDetailsLabel} from '@/modules/parking/utils/paymentZone'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

type Props = ParkingSessionProps & {report_code?: string}

export const ParkingMachineDetails = ({parkingSession, report_code}: Props) => {
  const {
    data: parkingMachines,
    isLoading: isLoadingParkingMachines,
    isFetching: isFetchingParkingMachines,
  } = useParkingMachinesQuery()

  const {
    currentData: parkingZoneData,
    isLoading: isLoadingParkingMachineData,
    isFetching: isFetchingParkingZone,
  } = useZoneByMachineQuery(
    parkingSession.parking_machine && report_code
      ? {
          report_code,
          machineId: parkingSession.parking_machine,
        }
      : skipToken,
  )

  const parkingMachine = parkingMachines?.find(
    p => p.id === parkingSession.parking_machine,
  )

  const directionsUrl = useGetGoogleMapsDirectionsUrl({
    lat: parkingMachine?.lat,
    lon: parkingMachine?.lon,
  })

  const startTime = toZonedDateTime(parkingSession.start_date_time)

  const machineDetailsLabel = useMemo(
    () => getParkingMachineDetailsLabel(parkingZoneData, startTime),
    [parkingZoneData, startTime],
  )

  const isLoading =
    isLoadingParkingMachineData ||
    isLoadingParkingMachines ||
    (!parkingMachines && isFetchingParkingMachines) ||
    (!parkingZoneData && isFetchingParkingZone)

  return (
    <MetaDataCard
      actions={
        directionsUrl ? (
          <ExternalLinkButton
            alignSelf="flex-start"
            label="Route openen"
            noPadding
            testID="PollingStationDetailsRouteExternalLinkButton"
            url={directionsUrl}
            variant="tertiary"
          />
        ) : undefined
      }
      iconName="map-marker"
      testID="ParkingSessionDetailsParkingMachineRow"
      title={`Parkeerautomaat ${parkingSession.parking_machine}`}>
      {isLoading ? (
        <PleaseWait testID="ParkingSessionPleaseWait" />
      ) : (
        <>
          {!!parkingMachine?.address && (
            <Phrase
              accessibilityLabel={`Adres: ${parkingMachine.address}`}
              accessible={false}>
              {parkingMachine.address}
            </Phrase>
          )}
          {!!machineDetailsLabel && (
            <Phrase
              accessibilityLabel={machineDetailsLabel}
              accessible={false}>
              {machineDetailsLabel}
            </Phrase>
          )}
        </>
      )}
    </MetaDataCard>
  )
}
