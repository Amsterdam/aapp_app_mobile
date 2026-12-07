import {VisitingHours} from '@/components/features/opening-times/VisitingHours'
import {VisitingHoursExceptions} from '@/components/features/opening-times/VisitingHoursExceptions'
import {VisitingHoursToday} from '@/components/features/opening-times/VisitingHoursToday'
import {Button} from '@/components/ui/buttons/Button'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {Column} from '@/components/ui/layout/Column'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {WasteGuideRecyclePointTopTaskButton} from '@/modules/waste-guide/components/recyclepoints/WasteGuideRecyclePointTopTaskButton'
import {useGetActiveRecyclePoint} from '@/modules/waste-guide/hooks/useGetActiveRecyclePoint'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'

export const WasteGuideRecyclePoint = () => {
  const {navigate} = useNavigation()
  const {activeRecyclePoint, isLoading} = useGetActiveRecyclePoint()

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
      <Column gutter="md">
        <WasteGuideRecyclePointTopTaskButton
          recyclePoint={activeRecyclePoint}
        />
        <VisitingHoursToday
          testID="WasteGuideRecyclePointsVisitingHoursCard"
          visitingHours={openingHours.regular}
          visitingHoursExceptions={openingHours.exceptions}
        />
      </Column>
      <VisitingHoursExceptions
        testID="WasteGuideRecyclePointsVisitingHoursCard"
        visitingHoursExceptions={openingHours.exceptions}
      />
      <VisitingHours
        testID="WasteGuideRecyclePointsVisitingHoursCard"
        visitingHours={openingHours.regular}
      />
      <Button
        label="Bekijk op de kaart"
        onPress={() => {
          navigate(WasteGuideRouteName.wasteGuideRecyclePointMap)
        }}
        testID="WasteGuideRecyclePointsSeeMapButton"
        variant="secondary"
      />
    </Column>
  )
}
