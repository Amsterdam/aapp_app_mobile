import {useFormContext} from 'react-hook-form'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {DatePicker} from '@/components/ui/forms/DatePicker'
import {RadioGroupControlled} from '@/components/ui/forms/RadioGroupControlled'
import {Column} from '@/components/ui/layout/Column'
import {Row} from '@/components/ui/layout/Row'
import {Title} from '@/components/ui/text/Title'
import {
  ALL_DATES_LABEL,
  CHOOSE_DATE_LABEL,
  THIS_WEEKEND_LABEL,
  TODAY_LABEL,
  TOMORROW_LABEL,
} from '@/modules/pride/constants'
import {usePrideEvents} from '@/modules/pride/hooks/usePrideEvents'
import type {PrideEventFormValues} from '@/modules/pride/types'
import {fromUnixSeconds} from '@/utils/datetime/fromUnixSeconds'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const options = [
  {label: ALL_DATES_LABEL, value: ALL_DATES_LABEL},
  {label: TODAY_LABEL, value: TODAY_LABEL},
  {label: TOMORROW_LABEL, value: TOMORROW_LABEL},
  {label: THIS_WEEKEND_LABEL, value: THIS_WEEKEND_LABEL},
  {label: CHOOSE_DATE_LABEL, value: CHOOSE_DATE_LABEL},
]

export const PrideEventDateBottomSheet = () => {
  const {events, isLoading, startedTimeStamp} = usePrideEvents()
  const dates = Array.from(
    new Set(events?.flatMap(event => [event.date_start, event.date_end]) ?? []),
  )
    .filter(Boolean)
    .map(date => Math.floor(toZonedDateTime(date).epochMilliseconds / 1000))
  const firstDate = fromUnixSeconds(
    dates.length
      ? Math.min(...dates)
      : Math.floor(toZonedDateTime().epochMilliseconds / 1000),
  )
  const lastDate = fromUnixSeconds(
    dates.length
      ? Math.max(...dates)
      : Math.floor(toZonedDateTime().epochMilliseconds / 1000),
  )
  const {watch, setValue} = useFormContext<PrideEventFormValues>()
  const selectedDate = watch('date')
  const customDate = watch('customDate')

  const {close} = useBottomSheet()

  return (
    <Box>
      <Column gutter="md">
        <Row>
          <Title
            level="h5"
            text="Kies een datum"
            textAlign="center"
          />
        </Row>
        <RadioGroupControlled
          name="date"
          options={options}
          testID="PrideEventDateBottomSheet"
        />
        {selectedDate === CHOOSE_DATE_LABEL && (
          <DatePicker
            date={new Date(customDate.epochMilliseconds)}
            maximumDate={new Date(lastDate.epochMilliseconds)}
            minimumDate={new Date(firstDate.epochMilliseconds)}
            mode={'date'}
            onChange={date => setValue('customDate', date)}
            theme="light"
          />
        )}
        {!!isLoading && (
          <PleaseWait
            startedTimeStamp={startedTimeStamp}
            testID="PrideEventDateBottomSheetPleaseWait"
          />
        )}
        <Button
          label="Gereed"
          onPress={close}
          testID="PrideEventDateBottomSheetButton"
        />
      </Column>
    </Box>
  )
}
