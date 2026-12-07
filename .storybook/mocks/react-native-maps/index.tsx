import {Image, StyleSheet, View} from 'react-native'
import type {MapViewProps} from 'react-native-maps'
import placeholder from './placeholder.svg?url'

const MapView = ({style, testID, onLayout}: MapViewProps) => (
  <View
    onLayout={onLayout}
    style={style}
    testID={testID}>
    <Image
      accessibilityLabel="Static map placeholder"
      resizeMode="cover"
      source={{uri: placeholder}}
      style={StyleSheet.absoluteFill}
    />
  </View>
)

export const Marker = () => null
export const Polyline = () => null
export const Geojson = () => null
export const Clusterer = () => null

export default MapView
