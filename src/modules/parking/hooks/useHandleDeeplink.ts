import {useEffect} from 'react'
import {RouteProp} from '@/app/navigation/types'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {alerts} from '@/modules/parking/alerts'
import {ParkingRouteName} from '@/modules/parking/routes'
import {useConfirmBalanceMutation} from '@/modules/parking/service'
import {setWalletBalanceIncreaseStartedAt} from '@/modules/parking/slice'
import {baseApi} from '@/services/baseApi'
import {useAlert} from '@/store/slices/alert'
import {toISOString} from '@/utils/datetime/toISOString'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const useHandleDeeplink = (
  route: RouteProp<ParkingRouteName.dashboard>,
) => {
  const {params} = route
  const {setAlert} = useAlert()
  const dispatch = useDispatch()
  const [confirmBalance] = useConfirmBalanceMutation()

  useEffect(() => {
    if (params?.action === 'increase-balance') {
      if (params.status === 'COMPLETED') {
        setAlert(alerts.increaseBalanceSuccess)
        dispatch(
          setWalletBalanceIncreaseStartedAt(toISOString(toZonedDateTime())),
        )
        void confirmBalance({
          order_id: params.order_id,
          status: params.status,
          signature: params.signature,
        })
      } else if (params.status === 'EXPIRED' || params.status === 'CANCELLED') {
        setAlert(alerts.increaseBalanceFailed)
      }
    } else if (params?.action === 'start-session-and-increase-balance') {
      if (params.status === 'COMPLETED') {
        setAlert(alerts.startSessionSuccess)
        void confirmBalance({
          order_id: params.order_id,
          status: params.status,
          signature: params.signature,
        }).then(() => {
          // these are invalidated in addition to the invalidateTags of the confirmBalance endpoint in the service
          dispatch(
            baseApi.util.invalidateTags(['ParkingSessions', 'ParkingPermits']),
          )
        })
      } else if (params.status === 'EXPIRED' || params.status === 'CANCELLED') {
        setAlert(alerts.increaseBalanceFailed)
      }
    }
  }, [confirmBalance, dispatch, params, setAlert])
}
