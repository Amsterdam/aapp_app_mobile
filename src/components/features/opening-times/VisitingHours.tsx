import {Column} from '@/components/ui/layout/Column'
import {HtmlContent} from '@/components/ui/text/HtmlContent'
import {List} from '@/components/ui/text/list/List'
import {Title} from '@/components/ui/text/Title'
import type {TestProps} from '@/components/ui/types'
import type {CityOffice} from '@/modules/contact/types'
import type {VisitingHour} from '@/types/openingTimes'
import {getGroupedOpeningHours} from '@/utils/openingTimes/getGroupedOpeningHours'

type Props = {
  visitingHours: VisitingHour[]
  visitingHoursContent?: CityOffice['visitingHoursContent']
} & TestProps

export const VisitingHours = ({
  visitingHours,
  visitingHoursContent,
  testID,
}: Props) => {
  if (visitingHoursContent) {
    return (
      <HtmlContent
        content={visitingHoursContent}
        testID={`${testID}Html`}
      />
    )
  }

  if (!visitingHours || visitingHours.length === 0) {
    return null
  }

  const items = getGroupedOpeningHours(visitingHours)

  return (
    <Column gutter="smd">
      <Title
        level="h3"
        testID={`${testID}Title`}
        text="Openingstijden"
      />
      <List
        gutter="no"
        items={items}
        testID={`${testID}GroupedList`}
      />
    </Column>
  )
}
