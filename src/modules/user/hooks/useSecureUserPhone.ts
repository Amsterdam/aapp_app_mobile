import {useCallback} from 'react'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {useRemoveSecureItems} from '@/hooks/secureStorage/useRemoveSecureItems'
import {useSetSecureItem} from '@/hooks/secureStorage/useSetSecureItem'
import {devError} from '@/processes/development'
import {SecureItemKey} from '@/utils/secureStorage'

export const useSecureUserPhone = () => {
  const {item: secureUserPhone, isLoading} = useGetSecureItem(
    SecureItemKey.userPhone,
  )
  const setSecureUserPhone = useSetSecureItem()
  const deleteSecureUserPhone = useRemoveSecureItems()

  const savePhoneNumber = useCallback(
    (phoneNumber: string, onSucces?: () => void) => {
      void setSecureUserPhone(SecureItemKey.userPhone, phoneNumber)
        .then(onSucces)
        .catch(devError)
    },
    [setSecureUserPhone],
  )

  const deletePhoneNumber = useCallback(
    (onSucces?: () => void) => {
      void deleteSecureUserPhone([SecureItemKey.userPhone], true)
        .then(onSucces)
        .catch(devError)
    },
    [deleteSecureUserPhone],
  )

  return {
    secureUserPhone: secureUserPhone ?? undefined,
    isLoading,
    savePhoneNumber,
    deletePhoneNumber,
  }
}
