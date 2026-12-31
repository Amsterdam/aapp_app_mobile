import {ReactNode, useMemo} from 'react'
import {useWindowDimensions} from 'react-native'
import {isTablet} from 'react-native-device-info'
import {DeviceContext} from '@/providers/device.context'

type Props = {
  children: ReactNode
}

export const DeviceProvider = ({children}: Props) => {
  const window = useWindowDimensions()

  const value = useMemo(
    () => ({
      isLandscape: window.height < window.width,
      isPortrait: window.height >= window.width,
      isTablet: isTablet(),
      isTallPhone: window.height / window.width > 2,
      ...window,
    }),
    [window],
  )

  return <DeviceContext value={value}>{children}</DeviceContext>
}
