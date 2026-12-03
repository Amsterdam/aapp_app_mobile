import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {Column} from '@/components/ui/layout/Column'
import {InlineLink} from '@/components/ui/text/InlineLink'
import {Title} from '@/components/ui/text/Title'
import {VisitingHours} from '@/modules/contact/components/city-offices/VisitingHours'
import {VisitingHoursExceptions} from '@/modules/contact/components/city-offices/VisitingHoursExceptions'
import {VisitingHoursToday} from '@/modules/contact/components/city-offices/VisitingHoursToday'
import {WasteGuideRecyclePointTopTaskButton} from '@/modules/waste-guide/components/recyclepoints/WasteGuideRecyclePointTopTaskButton'
import {useGetActiveRecyclePoint} from '@/modules/waste-guide/hooks/useGetActiveRecyclePoint'

export const WasteGuideRecyclePoint = () => {
  const {activeRecyclePoint, isLoading} = useGetActiveRecyclePoint()
  const {open: openBottomSheet} = useBottomSheet()

  if (isLoading) {
    return (
      <PleaseWait
        showFeedback
        testID="WasteGuideRecyclePointsPleaseWait"
      />
    )
  }

  if (!activeRecyclePoint) {
    return (
      <SomethingWentWrong testID="WasteGuideRecyclePointsSomethingWentWrong" />
    )
  }

  const {openingHours} = activeRecyclePoint

  return (
    <Column gutter="lg">
      <Column gutter="sm">
        <Title
          level="h1"
          text={`${activeRecyclePoint.name}${activeRecyclePoint.commercialWaste ? '' : ' (geen bedrijfsafval)'}`}
        />
        <InlineLink
          onPress={() => openBottomSheet()}
          testID="WasteGuideRecyclePointsContextSwitchButton"
          variant="disclosure">
          Kies een ander recyclepunt
        </InlineLink>
      </Column>
      <WasteGuideRecyclePointTopTaskButton recyclePoint={activeRecyclePoint} />
      <VisitingHoursToday
        visitingHours={openingHours.regular}
        visitingHoursExceptions={openingHours.exceptions}
      />
      <VisitingHoursExceptions
        visitingHoursExceptions={openingHours.exceptions}
      />
      <VisitingHours visitingHours={openingHours.regular} />
    </Column>
  )
}
