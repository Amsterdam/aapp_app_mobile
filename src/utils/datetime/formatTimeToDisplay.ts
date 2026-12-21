import {tryToPlainTime} from '@/utils/datetime/tryToPlainTime'
import {type Time} from '@/utils/datetime/types'

type Options = {
  hoursLabelShort?: boolean
  includeHoursLabel?: boolean
  replaceMidnightBy24?: boolean
}

export const formatTimeToDisplay = (
  date: Time,
  {
    includeHoursLabel = false,
    hoursLabelShort = false,
    replaceMidnightBy24,
  }: Options = {},
) => {
  if (date === '') {
    return ''
  }

  const clockTime = tryToPlainTime(date)

  let time = `${clockTime.hour.toString().padStart(2, '0')}.${clockTime.minute.toString().padStart(2, '0')}`

  if (replaceMidnightBy24 && time === '00.00') {
    time = '24.00'
  }

  if (!includeHoursLabel) {
    return time
  }

  return `${time}${hoursLabelShort ? 'u' : ' uur'}`
}
