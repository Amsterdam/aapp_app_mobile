import {useCallback} from 'react'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {useRemoveSecureItems} from '@/hooks/secureStorage/useRemoveSecureItems'
import {useSetSecureItem} from '@/hooks/secureStorage/useSetSecureItem'
import {devError} from '@/processes/development'
import {SecureItemKey} from '@/utils/secureStorage'

export const useSecureUserEmail = () => {
  const {item: secureUserEmail, isLoading} = useGetSecureItem(
    SecureItemKey.userEmail,
  )
  const setSecureUserEmail = useSetSecureItem()
  const deleteSecureUserEmail = useRemoveSecureItems()

  const saveEmailAddress = useCallback(
    (emailAddress: string, onSucces?: () => void) => {
      void setSecureUserEmail(SecureItemKey.userEmail, emailAddress)
        .then(onSucces)
        .catch(devError)
    },
    [setSecureUserEmail],
  )

  const deleteEmailAddress = useCallback(
    (onSucces?: () => void) => {
      void deleteSecureUserEmail([SecureItemKey.userEmail], true)
        .then(onSucces)
        .catch(devError)
    },
    [deleteSecureUserEmail],
  )

  return {secureUserEmail, isLoading, saveEmailAddress, deleteEmailAddress}
}
