import {useCallback} from 'react'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {alerts} from '@/modules/address/alerts'
import {useDeleteNotificationAddressMutation} from '@/modules/address/service'
import {removeAddress} from '@/modules/address/slice'
import {useAlert} from '@/store/slices/alert'

export const useRemoveMyAddress = (withAlert?: boolean) => {
  const dispatch = useDispatch()
  const {setAlert} = useAlert()
  const [deleteNotificationAddress] = useDeleteNotificationAddressMutation()

  return useCallback(() => {
    dispatch(removeAddress())

    if (withAlert) {
      setAlert(alerts.deleteAddressSuccess)
    }

    void deleteNotificationAddress()
  }, [dispatch, setAlert, deleteNotificationAddress, withAlert])
}
