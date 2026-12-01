import {InlineLink} from '@/components/ui/text/InlineLink'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'

export const NavigationButtonToWasteCalendar = () => {
  const {navigate} = useNavigation()

  return (
    <InlineLink
      accessibilityRole="link"
      onPress={() => navigate(WasteGuideRouteName.wasteGuideCalendar)}
      testID="WasteGuideWasteGuideCalendarButton"
      variant="internal">
      Bekijk de afvalkalender
    </InlineLink>
  )
}
