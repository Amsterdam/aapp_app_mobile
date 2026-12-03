import {InlineLink} from '@/components/ui/text/InlineLink'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {ServiceRouteName} from '@/modules/service/routes'
import type {WasteType} from '@/modules/waste-guide/types'

export const FractionMapNavigationButton = ({
  service_map_id,
  label,
  code,
}: Pick<WasteType, 'service_map_id' | 'label' | 'code'>) => {
  const navigation = useNavigation()

  return (
    <InlineLink
      accessibilityLabel="Navigeer naar de kaart met inleverplekken."
      accessibilityRole="link"
      onPress={() =>
        navigation.navigate(ModuleSlug.service, {
          screen: ServiceRouteName.map,
          params: {id: service_map_id, title: label},
        })
      }
      testID={`WasteGuideFraction${code}MapNavigationButton`}
      variant="internal">
      Kaart met inleverplekken in de buurt
    </InlineLink>
  )
}
