import {Column} from '@/components/ui/layout/Column'
import {List} from '@/components/ui/text/list/List'
import {Title} from '@/components/ui/text/Title'
import type {TestProps} from '@/components/ui/types'
import {CityOffice} from '@/modules/contact/types'
import {getUpcomingExceptionDescriptions} from '@/utils/openingTimes/getUpcomingExceptionDescriptions'

type Props = {
  visitingHoursExceptions: CityOffice['visitingHours']['exceptions']
} & TestProps

export const VisitingHoursExceptions = ({
  visitingHoursExceptions,
  testID,
}: Props) => {
  const items = getUpcomingExceptionDescriptions(visitingHoursExceptions)
  const uniqueExceptions = items.filter((e, idx) => e && e !== items[idx - 1])

  if (!uniqueExceptions.length) {
    return null
  }

  return (
    <Column gutter="smd">
      <Title
        level="h3"
        testID={`${testID}Title`}
        text="Aangepaste openingstijden"
      />
      <List
        gutter="no"
        items={uniqueExceptions}
        testID={`${testID}GroupedList`}
      />
    </Column>
  )
}
