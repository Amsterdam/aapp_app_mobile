import {skipToken} from '@reduxjs/toolkit/query'
import {useBurningGuideQuery} from '@/modules/burning-guide/service'
import {getForecast} from '@/modules/burning-guide/utils/getForecast'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

export const useGetForecast = (zipCode?: string) => {
  const {data, error, isError, isLoading} = useBurningGuideQuery(
    zipCode ?? skipToken,
  )

  const forecast = getForecast(toZonedDateTime(), data)

  return {error, forecast, isError, isLoading: isLoading}
}
