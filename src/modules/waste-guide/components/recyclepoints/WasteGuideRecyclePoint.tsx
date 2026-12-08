import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {VisitingHours} from '@/components/features/opening-times/VisitingHours'
import {VisitingHoursExceptions} from '@/components/features/opening-times/VisitingHoursExceptions'
import {VisitingHoursToday} from '@/components/features/opening-times/VisitingHoursToday'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {Column} from '@/components/ui/layout/Column'
import {InlineLink} from '@/components/ui/text/InlineLink'
import {Title} from '@/components/ui/text/Title'
import {WasteGuideRecyclePointAddress} from '@/modules/waste-guide/components/recyclepoints/WasteGuideRecyclePointAddress'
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
          text={activeRecyclePoint.name}
        />
        <InlineLink
          onPress={() => openBottomSheet()}
          testID="WasteGuideRecyclePointsContextSwitchButton"
          variant="disclosure">
          Kies een ander recyclepunt
        </InlineLink>
      </Column>
      <WasteGuideRecyclePointAddress recyclePoint={activeRecyclePoint} />
      <VisitingHoursToday
        testID="WasteGuideRecyclePointsVisitingHoursCard"
        visitingHours={openingHours.regular}
        visitingHoursExceptions={openingHours.exceptions}
      />
      <VisitingHoursExceptions
        testID="WasteGuideRecyclePointsVisitingHoursCard"
        visitingHoursExceptions={openingHours.exceptions}
      />
      <VisitingHours
        testID="WasteGuideRecyclePointsVisitingHoursCard"
        visitingHours={openingHours.regular}
      />
    </Column>
  )
}
