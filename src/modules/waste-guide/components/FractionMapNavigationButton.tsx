import {InlineLink} from '@/components/ui/text/InlineLink'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'
import type {WasteType} from '@/modules/waste-guide/types'

export const FractionMapNavigationButton = ({
  service_map_id,
  label,
  code,
}: Pick<WasteType, 'service_map_id' | 'label' | 'code'>) => {
  const navigation = useNavigation()

  if (!service_map_id) {
    return null
  }

  return (
    <InlineLink
      accessibilityLabel="Navigeer naar de kaart met inleverplekken."
      accessibilityRole="link"
      onPress={() =>
        navigation.navigate(WasteGuideRouteName.wasteGuideFractionMap, {
          id: service_map_id,
          title: `Inleverplek ${label?.toLowerCase()}`,
        })
      }
      testID={`WasteGuideFraction${code}MapNavigationButton`}
      variant="internal">
      Kaart met inleverplekken in de buurt
    </InlineLink>
  )
}
