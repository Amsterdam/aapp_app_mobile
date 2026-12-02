import {Pressable} from '@/components/ui/buttons/Pressable'
import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {Row} from '@/components/ui/layout/Row'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Title} from '@/components/ui/text/Title'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {ServicePointCustomIcon} from '@/modules/service/components/ServicePointCustomIcon'
import type {
  ServiceMapResponse,
  ServiceMapResponseIcon,
  ServicePointFeature,
} from '@/modules/service/exports/types'
import {useServicePointListItemData} from '@/modules/service/hooks/useServicePointListItemData'

type Props = {
  icon?: ServiceMapResponseIcon
  listProperty: ServiceMapResponse['list_property']
  moduleSlug: ModuleSlug
  onPress: (servicePointId: ServicePointFeature['id']) => void
  servicePoint: ServicePointFeature
}

export const ServicePointListItem = ({
  listProperty,
  servicePoint,
  onPress,
  icon,
  moduleSlug,
}: Props) => {
  const {accessibilityLabel, listPropertyValue, distanceToPoint} =
    useServicePointListItemData(servicePoint, listProperty, moduleSlug)

  return (
    <Box insetHorizontal="md">
      <Pressable
        accessibilityLabel={accessibilityLabel}
        onPress={() => onPress(servicePoint.id)}
        testID="ServicePointListItemButton">
        <Box insetVertical="sm">
          <Row gutter="md">
            {!!icon && (
              <ServicePointCustomIcon
                icon={icon}
                testID="ServicePointListItemServicePointCustomIcon"
              />
            )}
            <Column
              grow={1}
              shrink={1}>
              <Title
                accessible={false}
                color="link"
                level="h5"
                text={servicePoint.properties.aapp_title}
              />
              {!!listPropertyValue && (
                <Paragraph accessible={false}>{listPropertyValue}</Paragraph>
              )}
              {!!distanceToPoint && (
                <Paragraph
                  accessible={false}
                  color="secondary">
                  {distanceToPoint}
                </Paragraph>
              )}
            </Column>
          </Row>
        </Box>
      </Pressable>
    </Box>
  )
}
