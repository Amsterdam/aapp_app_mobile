import {useMemo} from 'react'
import {useFormContext} from 'react-hook-form'
import {FlatList} from 'react-native'
import {ContentButton} from '@/components/ui/buttons/ContentButton'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {SelectButtonControlled} from '@/components/ui/forms/SelectButtonControlled'
import {Gutter} from '@/components/ui/layout/Gutter'
import {Row} from '@/components/ui/layout/Row'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {
  ALL_DATES_LABEL,
  ALL_TYPES_LABEL,
  CHOOSE_DATE_LABEL,
  THIS_WEEKEND_LABEL,
  TODAY_LABEL,
  TOMORROW_LABEL,
} from '@/modules/pride/constants'
import {usePrideEvents} from '@/modules/pride/hooks/usePrideEvents'
import {PrideRouteName} from '@/modules/pride/routes'
import type {PrideEventFormValues} from '@/modules/pride/types'
import {eventIsOnDay} from '@/modules/pride/utils/eventIsOnDay'
import {eventIsThisWeekend} from '@/modules/pride/utils/eventIsThisWeekend'
import {formatMeta} from '@/modules/pride/utils/formatMeta'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {formatDateToDisplay} from '@/utils/datetime/formatDateToDisplay'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withDateField} from '@/utils/datetime/withDateField'

export const PrideEventsList = () => {
  const {navigate} = useNavigation()
  const {watch} = useFormContext<PrideEventFormValues>()
  const {events, isLoading, isError, startedTimeStamp} = usePrideEvents()
  const selectedType = watch('type')
  const selectedDate = watch('date')
  const customDate = watch('customDate')
  const filteredData = useMemo(() => {
    if (!events) {
      return []
    }

    const today = withDateField(toZonedDateTime(), 'hour', 5)

    return events.filter(event => {
      const matchesType =
        selectedType === ALL_TYPES_LABEL || event.type === selectedType
      const matchesDate =
        selectedDate === ALL_DATES_LABEL ||
        (selectedDate === TODAY_LABEL && eventIsOnDay(today, event)) ||
        (selectedDate === TOMORROW_LABEL &&
          eventIsOnDay(addDateTime(today, 1, 'day'), event)) ||
        (selectedDate === THIS_WEEKEND_LABEL && eventIsThisWeekend(event)) ||
        (selectedDate === CHOOSE_DATE_LABEL &&
          eventIsOnDay(
            withDateField(toZonedDateTime(customDate), 'hour', 5),
            event,
          ))

      return matchesType && matchesDate
    })
  }, [events, selectedType, selectedDate, customDate])

  return (
    <>
      <Box>
        <Row gutter="smd">
          <SelectButtonControlled<PrideEventFormValues, 'type'>
            bottomSheetVariant="type"
            name="type"
            testID="PrideEventTypeSelectButton"
            title={value =>
              value.length > 12 ? `${value.slice(0, 12)}...` : value
            }
          />
          <SelectButtonControlled<PrideEventFormValues, 'date'>
            bottomSheetVariant="date"
            name="date"
            testID="PrideEventDateSelectButton"
            title={value =>
              value === CHOOSE_DATE_LABEL
                ? `${formatDateToDisplay(customDate)}`
                : value
            }
          />
        </Row>
      </Box>
      <FlatList
        data={filteredData}
        ItemSeparatorComponent={<Gutter height="md" />}
        ListEmptyComponent={
          isLoading ? (
            <PleaseWait
              startedTimeStamp={startedTimeStamp}
              testID="PrideEventsListPleaseWait"
            />
          ) : isError ? (
            <SomethingWentWrong
              inset="md"
              testID="PrideEventsListSomethingWentWrong"
            />
          ) : undefined
        }
        ListFooterComponent={<Gutter height="xl" />}
        renderItem={({item}) => (
          <ContentButton
            icon={{name: 'calendar', color: 'cityPass'}}
            imageBackgroundColor="pride"
            meta={formatMeta(item)}
            onPress={() => navigate(PrideRouteName.eventDetails, {id: item.id})}
            testID={`PrideEvent${item.id}Button`}
            title={item.title}
            titleColor="cityPass"
          />
        )}
      />
    </>
  )
}
