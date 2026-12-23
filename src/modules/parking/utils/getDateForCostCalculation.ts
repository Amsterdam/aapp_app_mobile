import {compareDateTime} from '@/utils/datetime/compareDateTime'

type Params = {
  endTime?: Temporal.ZonedDateTime
  originalEndTime?: Temporal.ZonedDateTime
  startTime?: Temporal.ZonedDateTime
}

export function getDateForCostCalculation(
  parameters: Params & Required<Pick<Params, 'endTime' | 'startTime'>>,
): {
  calculatedEndTime: Temporal.ZonedDateTime
  calculatedStartTime: Temporal.ZonedDateTime
  isEndTimeBeforeOriginal: boolean
}
export function getDateForCostCalculation(parameters: Params): {
  calculatedEndTime: Temporal.ZonedDateTime | undefined
  calculatedStartTime: Temporal.ZonedDateTime | undefined
  isEndTimeBeforeOriginal: boolean
}

export function getDateForCostCalculation({
  endTime,
  originalEndTime,
  startTime,
}: Params) {
  const isEndTimeBeforeOriginal =
    originalEndTime && endTime
      ? compareDateTime(endTime, originalEndTime) < 0
      : false
  const newEndTime =
    endTime && startTime && compareDateTime(endTime, startTime) < 0
      ? startTime
      : endTime
  const newStartTime = originalEndTime ?? startTime

  const isNewEndTimeBeforeNewStartTime =
    newEndTime && newStartTime
      ? compareDateTime(newEndTime, newStartTime) < 0
      : false
  const calculatedEndTime = isNewEndTimeBeforeNewStartTime
    ? newStartTime
    : newEndTime
  const calculatedStartTime = isNewEndTimeBeforeNewStartTime
    ? newEndTime
    : newStartTime

  return {
    isEndTimeBeforeOriginal,
    calculatedEndTime,
    calculatedStartTime,
  }
}
