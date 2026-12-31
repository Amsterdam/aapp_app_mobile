import {useFocusEffect} from '@react-navigation/native'
import {type DependencyList, useCallback} from 'react'
import {useAppState} from '@/hooks/useAppState'

export const useFocusAndForegroundEffect = (
  callback: () => void,
  deps: DependencyList,
): void => {
  // oxlint-disable-next-line react/exhaustive-deps react/use-memo
  const onCallback = useCallback(callback, deps)

  useFocusEffect(onCallback)
  useAppState({
    onForeground: onCallback,
  })
}
