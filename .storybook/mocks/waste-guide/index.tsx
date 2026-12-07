import {createContext, type PropsWithChildren, useContext} from 'react'
import type {useGetWasteGuide as useGetWasteGuideOriginal} from '@/modules/waste-guide/hooks/useGetWasteGuide'
import type {WasteGuideResponse} from '@/modules/waste-guide/types'

export type WasteGuideStorybookParameters = Partial<{
  data: WasteGuideResponse
  isError: boolean
  isLoading: boolean
}>

const WasteGuideStorybookContext = createContext<WasteGuideStorybookParameters>(
  {},
)

export const WasteGuideStorybookProvider = ({
  children,
  parameters,
}: PropsWithChildren<{parameters?: WasteGuideStorybookParameters}>) => (
  <WasteGuideStorybookContext.Provider value={parameters ?? {}}>
    {children}
  </WasteGuideStorybookContext.Provider>
)

export const useGetWasteGuide = (): ReturnType<
  typeof useGetWasteGuideOriginal
> => {
  const {isLoading = false, isError = false, data} =
    useContext(WasteGuideStorybookContext) ?? {}

  return {
    address: undefined,
    error: undefined,
    getWasteGuideIsError: isError,
    hasValidAddress: true,
    isFetchingAddress: false,
    isFetchingWasteGuide: isLoading,
    isLoading,
    wasteGuide: data,
  }
}
