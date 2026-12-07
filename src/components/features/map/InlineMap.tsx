import {useCallback, useState, type ComponentProps, type ReactNode} from 'react'
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type LayoutRectangle,
} from 'react-native'
import type {MapViewProps} from 'react-native-maps'
import {MapBase} from '@/components/features/map/MapBase'
import type {Theme} from '@/themes/themes'
import {useThemable} from '@/themes/useThemable'

type MapDimensions = Pick<LayoutRectangle, 'height' | 'width'>

type Props = Pick<
  ComponentProps<typeof MapBase>,
  'moduleSlug' | 'initialRegion' | 'focusType' | 'onRegionChangeComplete'
> & {
  children?: ReactNode | ((dimensions: MapDimensions) => ReactNode)
  /**
   * @default false
   */
  isInteractive?: boolean
  /**
   * Reserves the preview's layout without mounting the native map.
   */
  isLoading?: boolean
}

const getInteractiveConfig: (
  isInteractive?: boolean,
) => Partial<MapViewProps> = isInteractive => ({
  zoomEnabled: isInteractive,
  pitchEnabled: isInteractive,
  rotateEnabled: isInteractive,
  scrollEnabled: isInteractive,
  zoomTapEnabled: isInteractive,
  poiClickEnabled: isInteractive,
  scrollDuringRotateOrZoomEnabled: isInteractive,
})

export const InlineMap = ({
  children,
  isInteractive = false,
  isLoading = false,
  initialRegion,
  ...mapProps
}: Props) => {
  const styles = useThemable(createStyles)
  const [mapDimensions, setMapDimensions] = useState<
    MapDimensions | undefined
  >()

  const onLayout = useCallback(({nativeEvent: {layout}}: LayoutChangeEvent) => {
    if (layout.width <= 0 || layout.height <= 0) {
      return
    }

    setMapDimensions(previous =>
      previous?.width === layout.width && previous.height === layout.height
        ? previous
        : {width: layout.width, height: layout.height},
    )
  }, [])

  return (
    <View
      onLayout={onLayout}
      style={styles.container}>
      {!isLoading && (
        <MapBase
          {...mapProps}
          {...getInteractiveConfig(isInteractive)}
          cacheEnabled
          initialRegion={initialRegion}
          onTouchEnd={undefined}
          region={initialRegion}
          userLocationCalloutEnabled={false}>
          {typeof children === 'function'
            ? !!mapDimensions && children(mapDimensions)
            : children}
        </MapBase>
      )}
    </View>
  )
}

const createStyles = ({media}: Theme) =>
  StyleSheet.create({
    container: {
      width: '100%',
      aspectRatio: media.aspectRatio.extraWide,
    },
  })
