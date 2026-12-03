import type {ComponentProps, PropsWithChildren} from 'react'
import {StyleSheet} from 'react-native'
import type {MapViewProps} from 'react-native-maps'
import {MapBase} from '@/components/features/map/MapBase'
import type {Theme} from '@/themes/themes'
import {useThemable} from '@/themes/useThemable'

type MiniMapProps = Pick<
  ComponentProps<typeof MapBase>,
  'moduleSlug' | 'initialRegion' | 'focusType' | 'onRegionChangeComplete'
> & {
  isError?: boolean
  /**
   * @default false
   */
  isInteractive?: boolean
  isLoading: boolean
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
  isInteractive = false,
  ...mapProps
}: PropsWithChildren<MiniMapProps>) => {
  const styles = useThemable(createStyles)

  return (
    <MapBase
      {...mapProps}
      {...getInteractiveConfig(isInteractive)}
      cacheEnabled
      loadingEnabled
      onTouchEnd={undefined}
      style={styles.container}
      toolbarEnabled={false}
      userLocationCalloutEnabled={false}
    />
  )
}

const createStyles = (_theme: Theme) =>
  StyleSheet.create({
    container: {
      width: '100%',
      aspectRatio: 3 / 1,
    },
  })
