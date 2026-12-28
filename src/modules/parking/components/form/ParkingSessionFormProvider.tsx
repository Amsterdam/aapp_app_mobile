import {ReactNode, useMemo, useRef} from 'react'
import {FormProvider, useForm} from 'react-hook-form'
import {useCurrentParkingPermit} from '@/modules/parking/hooks/useCurrentParkingPermit'
import {ParkingSessionContext} from '@/modules/parking/hooks/useParkingSession'
import type {ParkingLicensePlateBase} from '@/modules/parking/types'
import {ParkingSession} from '@/modules/parking/types'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

type Props = {
  children: ReactNode
  defaultValues?: {
    licensePlate?: ParkingLicensePlateBase
    startTime?: string
  }
} & (
  | {extendVisitorSession: true; parkingSession: ParkingSession}
  | {extendVisitorSession?: false; parkingSession?: ParkingSession}
)

export type ParkingSessionFormValues = {
  endTime?: Temporal.ZonedDateTime
  licensePlate?: ParkingLicensePlateBase
  originalEndTime?: Temporal.ZonedDateTime
  originalStartTime?: Temporal.ZonedDateTime
  parking_machine?: string
  parking_machine_favorite?: boolean
  ps_right_id?: number
  report_code?: string
  startTime: Temporal.ZonedDateTime
}

const getDefaultValues = ({
  licensePlate,
  startTime,
  extendVisitorSession,
  parkingSession,
}: Omit<Props, 'children' | 'defaultValues'> &
  Props['defaultValues']): ParkingSessionFormValues => {
  if (parkingSession) {
    return {
      licensePlate: {
        vehicle_id: parkingSession.vehicle_id,
        visitor_name: parkingSession.visitor_name,
      },
      startTime: toZonedDateTime(
        extendVisitorSession
          ? parkingSession.end_date_time
          : parkingSession.start_date_time,
      ),
      originalStartTime: toZonedDateTime(parkingSession.start_date_time),
      endTime: toZonedDateTime(parkingSession.end_date_time),
      originalEndTime: toZonedDateTime(parkingSession.end_date_time),
      parking_machine: parkingSession.parking_machine,
      ps_right_id: parkingSession.ps_right_id,
      report_code: parkingSession.report_code,
    }
  }

  return {
    licensePlate,
    startTime:
      compareDateTime(toZonedDateTime(startTime), toZonedDateTime()) > 0
        ? toZonedDateTime(startTime)
        : toZonedDateTime(),
  }
}

export const ParkingSessionFormProvider = ({
  children,
  defaultValues,
  parkingSession,
  extendVisitorSession = false,
}: Props) => {
  const {started_at} = useCurrentParkingPermit()

  const isNotYetActivePermit =
    !!started_at &&
    compareDateTime(
      toZonedDateTime(started_at),
      toZonedDateTime(defaultValues?.startTime),
    ) > 0

  const form = useForm<ParkingSessionFormValues>({
    defaultValues: getDefaultValues({
      startTime: isNotYetActivePermit
        ? String(started_at)
        : defaultValues?.startTime,
      licensePlate: defaultValues?.licensePlate,
      parkingSession,
      extendVisitorSession,
    }),
  })
  const startTimeRef = useRef<Temporal.ZonedDateTime | null>(null)
  const userHasEditedStart = useRef(false)

  const value = useMemo(
    () => ({startTimeRef, userHasEditedStart}),
    [startTimeRef, userHasEditedStart],
  )

  return (
    <FormProvider {...form}>
      <ParkingSessionContext.Provider value={value}>
        {children}
      </ParkingSessionContext.Provider>
    </FormProvider>
  )
}
