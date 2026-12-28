import {useCallback, type ComponentProps} from 'react'
import {StyleSheet} from 'react-native'
// eslint-disable-next-line no-restricted-imports
import DatePickerRN from 'react-native-date-picker'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {devError} from '@/processes/development'
import {useAlert} from '@/store/slices/alert'
import {fromFixedOffsetDate} from '@/utils/datetime/fromFixedOffsetDate'
import {secondsToNanoseconds} from '@/utils/datetime/secondsToNanoseconds'
import {toFixedOffsetDate} from '@/utils/datetime/toFixedOffsetDate'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

type DatePickerProps = Omit<
  ComponentProps<typeof DatePickerRN>,
  'is24hourSource' | 'locale' | 'timeZoneOffsetInMinutes' | 'onDateChange'
> & {onChange: (date: Temporal.ZonedDateTime) => void}

export const DatePicker = ({onChange, ...props}: DatePickerProps) => {
  const {setAlert} = useAlert()
  const selectedDate = toZonedDateTime(props.date)
  const selectedOffset = selectedDate.offset
  const minimumDate = toFixedOffsetDate(props.minimumDate, selectedOffset)
  const maximumDate = toFixedOffsetDate(props.maximumDate, selectedOffset)

  const onDateChange = useCallback(
    (date: Date) => {
      let enteredDateTime: Temporal.ZonedDateTime

      try {
        enteredDateTime = fromFixedOffsetDate(date, selectedOffset)
      } catch (error) {
        if (!(error instanceof RangeError)) {
          throw error
        }

        devError(error)
        setAlert({
          testID: 'DatePickerInvalidTimeAlert',
          variant: AlertVariant.warning,
          title: 'Kies een ander tijdstip',
          text: 'Dit tijdstip bestaat niet of komt twee keer voor door de overgang tussen zomer- en wintertijd.',
        })

        return
      }

      onChange(enteredDateTime)
    },
    [selectedOffset, onChange, setAlert],
  )

  return (
    <DatePickerRN
      {...props}
      is24hourSource="locale"
      locale="nl-NL"
      maximumDate={maximumDate}
      minimumDate={minimumDate}
      onDateChange={onDateChange}
      style={[styles.centerSelf, props.style]}
      theme={props.theme || 'light'}
      timeZoneOffsetInMinutes={
        selectedDate.offsetNanoseconds / secondsToNanoseconds(60)
      }
    />
  )
}

const styles = StyleSheet.create({
  centerSelf: {
    alignSelf: 'center',
  },
})
