import {render} from '@testing-library/react-native'
import {AutomaticLogoutAlert} from '@/modules/city-pass/components/AutomaticLogoutAlert'

jest.mock('@/components/ui/buttons/Pressable', () => ({
  Pressable:
    jest.requireActual<typeof import('react-native')>('react-native').View,
}))
jest.mock('@/components/ui/feedback/alert/AlertBase', () => ({
  AlertBase: () => null,
}))
jest.mock('@/hooks/redux/useDispatch', () => ({
  useDispatch: () => jest.fn(),
}))
jest.mock('@/hooks/redux/useSelector', () => ({
  useSelector: () => false,
}))
jest.mock('@/hooks/accessibility/useIsReduceMotionEnabled', () => ({
  useIsReduceMotionEnabled: () => false,
}))

describe('AutomaticLogoutAlert Amsterdam calendar', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each([
    ['2027-07-20T12:00:00+02:00', true],
    ['2027-07-10T00:00:00+02:00', false],
    ['2027-08-02T12:00:00+02:00', false],
  ])('uses August 1 as the next annual logout date on %s', (now, visible) => {
    jest.setSystemTime(new Date(now))
    const {queryByTestId} = render(<AutomaticLogoutAlert />)

    expect(queryByTestId('CityPassAutomaticLogoutAlertButton') !== null).toBe(
      visible,
    )
  })
})
