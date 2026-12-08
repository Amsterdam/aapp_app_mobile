import {fireEvent, render} from '@testing-library/react-native'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {ModuleAlerts} from '@/components/ui/feedback/alert/ModuleAlerts'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import type {ModuleAlert} from '@/modules/types'
import {StoreProvider} from '@/providers/store.provider'
import {
  initModuleAlerts,
  reset as resetModuleAlerts,
} from '@/store/slices/moduleAlerts'
import {store} from '@/store/store'

const informationAlert = {
  body: 'Planned maintenance is scheduled.',
  title: 'Planned maintenance',
  type: AlertVariant.information,
} satisfies ModuleAlert

const warningAlert = {
  body: 'This service is temporarily unavailable.',
  title: 'Service unavailable',
  type: AlertVariant.warning,
} satisfies ModuleAlert

const renderWithAlerts = (alerts: Array<ModuleAlert>) => {
  store.dispatch(initModuleAlerts([ModuleSlug.parking, alerts]))

  return render(
    <StoreProvider>
      <ModuleAlerts moduleSlug={ModuleSlug.parking} />
    </StoreProvider>,
  )
}

describe('ModuleAlerts', () => {
  beforeEach(() => {
    store.dispatch(resetModuleAlerts())
  })

  it('renders nothing when there are no alerts', () => {
    const {queryByTestId} = renderWithAlerts([])

    expect(queryByTestId('ModuleAlert')).toBeNull()
  })

  it.each([undefined, null])(
    'renders nothing when moduleSlug is %s',
    invalidModuleSlug => {
      const {queryByTestId} = render(
        <StoreProvider>
          <ModuleAlerts
            // @ts-expect-error Deliberately test invalid runtime values.
            moduleSlug={invalidModuleSlug}
          />
        </StoreProvider>,
      )

      expect(queryByTestId('ModuleAlert')).toBeNull()
    },
  )

  it('renders informational and warning alerts', () => {
    const {getAllByTestId, getByText} = renderWithAlerts([
      informationAlert,
      warningAlert,
    ])

    expect(getAllByTestId('ModuleAlert')).toHaveLength(2)
    expect(getByText(informationAlert.title)).toBeTruthy()
    expect(getByText(informationAlert.body)).toBeTruthy()
    expect(getByText(warningAlert.title)).toBeTruthy()
    expect(getByText(warningAlert.body)).toBeTruthy()
  })

  it('dismisses informational alerts from the module alert state', () => {
    const {getByTestId, queryByTestId, unmount} = renderWithAlerts([
      informationAlert,
    ])

    fireEvent.press(getByTestId('ModuleAlertButton'))

    expect(queryByTestId('ModuleAlert')).toBeNull()

    unmount()

    const {queryByTestId: queryAfterRemount} = renderWithAlerts([
      informationAlert,
    ])

    expect(queryAfterRemount('ModuleAlert')).toBeNull()
  })

  it('hides warning alerts without marking them dismissed', () => {
    const {getByTestId, queryByTestId, unmount} = renderWithAlerts([
      warningAlert,
    ])

    fireEvent.press(getByTestId('ModuleAlertButton'))

    expect(queryByTestId('ModuleAlert')).toBeNull()

    unmount()

    const {getByTestId: getByTestIdAfterRemount} = renderWithAlerts([
      warningAlert,
    ])

    expect(getByTestIdAfterRemount('ModuleAlert')).toBeTruthy()
  })
})
