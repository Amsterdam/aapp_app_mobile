import type {ParkingSessionFormValues} from '@/modules/parking/components/form/ParkingSessionFormProvider'

export const parseError = (code: string | undefined) => {
  let type:
    | Exclude<
        keyof ParkingSessionFormValues,
        | 'originalStartTime'
        | 'originalEndTime'
        | 'parking_machine_favorite'
        | 'report_code'
      >
    | undefined
  let message: string | undefined

  if (
    code === 'SSP_PARKING_MACHINE_NOT_IN_ZONE' ||
    code === 'SSP_PARKING_ZONE_INVALID'
  ) {
    type = 'parking_machine'
    message =
      'Deze parkeerautomaat ligt buiten het vergunninggebied. Kies een andere automaat.'
  } else if (code === 'SSP_NOT_FOUND') {
    type = 'parking_machine'
    message = 'Deze parkeerautomaat bestaat niet. Kies een andere automaat.'
  } else if (code === 'SSP_START_TIME_IN_PAST') {
    type = 'startTime'
    message = 'Starttijd mag niet in het verleden liggen.'
  } else if (code === 'SSP_START_TIME_INVALID') {
    type = 'startTime'
    message = 'Deze starttijd is niet toegestaan.'
  }

  return {type, message}
}
