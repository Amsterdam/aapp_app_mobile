import {useCallback, useEffect, useRef} from 'react'
import {useMap} from '@/components/features/map/hooks/useMap'
import type {IconProps} from '@/components/ui/media/Icon'
import {usePermission} from '@/hooks/permissions/usePermission'
import {useSelectedAddress} from '@/modules/address/exports/hooks/useSelectedAddress'
import {useNavigateToInstructionsScreen} from '@/modules/address/exports/useNavigateToInstructionsScreen'
import {useRequestLocationFetch} from '@/modules/address/hooks/useRequestLocationFetch'
import {useSetLocationType} from '@/modules/address/hooks/useSetLocationType'
import type {ModuleSlug} from '@/modules/generated/slugs.generated'
import {Permissions} from '@/types/permissions'

const getIconLocation = (
  isSetLocation: boolean,
  isFetching: boolean,
): IconProps => {
  if (isFetching) {
    return {name: 'spinner'}
  }

  if (isSetLocation) {
    return {name: 'gps-ios', isFilled: true}
  }

  return {name: 'gps-ios'}
}

export const useMapControlsLocationButton = (moduleSlug: ModuleSlug) => {
  const {locationType, isFetching, address} = useSelectedAddress(moduleSlug)
  const setLocationType = useSetLocationType(moduleSlug)
  const animateToUserRef = useRef(false)

  const {map} = useMap()
  const {requestPermission: requestLocationPermission} = usePermission(
    Permissions.location,
  )
  const navigateToInstructionsScreen = useNavigateToInstructionsScreen(
    Permissions.location,
  )

  const {startLocationFetch} = useRequestLocationFetch(moduleSlug)

  const isSetLocation = locationType === 'location' && !!address?.coordinates

  const onPressLocationButton = useCallback(async () => {
    if (isSetLocation) {
      map?.animateToRegion(
        {
          latitude: address.coordinates!.lat,
          longitude: address.coordinates!.lon,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500,
      )

      return
    }

    const permission = await requestLocationPermission()

    startLocationFetch()

    if (!permission) {
      navigateToInstructionsScreen()

      return
    }

    setLocationType('location')
    animateToUserRef.current = true
  }, [
    address,
    isSetLocation,
    startLocationFetch,
    map,
    navigateToInstructionsScreen,
    requestLocationPermission,
    setLocationType,
  ])

  useEffect(() => {
    // This effect is responsible for immediately animating to the user's location when the button is pressed and locationType first switches to 'location'.
    if (
      locationType !== 'location' ||
      isFetching ||
      animateToUserRef.current === false ||
      !address?.coordinates
    ) {
      return
    }

    map?.animateToRegion(
      {
        latitude: address.coordinates.lat,
        longitude: address.coordinates.lon,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      500,
    )
    animateToUserRef.current = false
  }, [address, locationType, map, isFetching])

  const icon = getIconLocation(isSetLocation, isFetching)

  return {onPressLocationButton, icon}
}
