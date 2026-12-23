import {FormProvider, useForm} from 'react-hook-form'
import {Screen} from '@/components/features/screen/Screen'
import {PrideEventsBottomSheet} from '@/modules/pride/components/PrideEventsBottomSheet'
import {PrideEventsList} from '@/modules/pride/components/PrideEventsList'
import {ALL_DATES_LABEL, ALL_TYPES_LABEL} from '@/modules/pride/constants'
import type {PrideEventFormValues} from '@/modules/pride/types'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const PrideEventsScreen = () => {
  const form = useForm<PrideEventFormValues>({
    defaultValues: {
      type: ALL_TYPES_LABEL,
      date: ALL_DATES_LABEL,
      customDate: toZonedDateTime(),
    },
  })

  return (
    <FormProvider {...form}>
      <Screen
        bottomSheet={<PrideEventsBottomSheet />}
        scroll={false}
        testID="PrideEventsScreen"
        withBottomInset={false}>
        <PrideEventsList />
      </Screen>
    </FormProvider>
  )
}
