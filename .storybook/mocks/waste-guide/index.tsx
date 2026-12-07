import {createContext, type PropsWithChildren, useContext} from 'react'
import type {Address} from '@/modules/address/exports/types'
import type {useGetWasteGuide as useGetWasteGuideOriginal} from '@/modules/waste-guide/hooks/useGetWasteGuide'
import type {WasteGuideResponse} from '@/modules/waste-guide/types'

export type WasteGuideStorybookParameters = Partial<{
  address: Address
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
  const {
    isLoading = false,
    isError = false,
    data,
    address,
  } = useContext(WasteGuideStorybookContext) ?? {}

  return {
    address,
    error: undefined,
    getWasteGuideIsError: isError,
    hasValidAddress: !!address,
    isFetchingAddress: false,
    isFetchingWasteGuide: isLoading,
    isLoading,
    wasteGuide: data,
  }
}
