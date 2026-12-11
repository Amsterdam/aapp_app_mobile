import {fireEvent, render} from '@testing-library/react-native'
import {ModuleAlerts} from '@/components/ui/feedback/alert/ModuleAlerts'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import {
  ModuleAlertType,
  type ModuleAlert,
  type ModuleServerConfig,
} from '@/modules/types'
import {StoreProvider} from '@/providers/store.provider'
import {
  initModuleAlerts,
  reset as resetModuleAlerts,
} from '@/store/slices/moduleAlerts'
import {store} from '@/store/store'

const informationAlert = {
  body: 'Planned maintenance is scheduled.',
  title: 'Planned maintenance',
  type: ModuleAlertType.info,
  id: '123',
} satisfies ModuleAlert

const warningAlert = {
  body: 'This service is temporarily unavailable.',
  title: 'Service unavailable',
  type: ModuleAlertType.warning,
  id: '234',
} satisfies ModuleAlert

const renderWithAlerts = (alerts: Array<ModuleAlert>) => {
  const module: Partial<ModuleServerConfig> = {
    moduleSlug: ModuleSlug.parking,
    alerts,
  }

  store.dispatch(initModuleAlerts([module as ModuleServerConfig]))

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
    const {toJSON} = renderWithAlerts([])

    expect(toJSON()).toBeNull()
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
    const {getByTestId, toJSON, unmount} = renderWithAlerts([informationAlert])

    fireEvent.press(getByTestId('ModuleAlertContainerButton'))

    expect(toJSON()).toBeNull()

    unmount()

    const {queryByTestId: queryAfterRemount} = renderWithAlerts([
      informationAlert,
    ])

    expect(queryAfterRemount('ModuleAlert')).toBeNull()
  })

  it.each([ModuleAlertType.warning, ModuleAlertType.error])(
    'hides %s alerts and their container until remount',
    type => {
      const alert = {...warningAlert, type}
      const {getByTestId, toJSON, unmount} = renderWithAlerts([alert])

      fireEvent.press(getByTestId('ModuleAlertContainerButton'))

      expect(toJSON()).toBeNull()

      unmount()

      const {getByTestId: getByTestIdAfterRemount} = renderWithAlerts([alert])

      expect(getByTestIdAfterRemount('ModuleAlert')).toBeTruthy()
    },
  )

  it('keeps remaining alerts visible until the last alert is closed', () => {
    const {getAllByTestId, getByTestId, queryByText, toJSON} = renderWithAlerts(
      [warningAlert, informationAlert],
    )

    fireEvent.press(getAllByTestId('ModuleAlertContainerButton')[0])

    expect(queryByText(warningAlert.title)).toBeNull()
    expect(getAllByTestId('ModuleAlert')).toHaveLength(1)

    fireEvent.press(getByTestId('ModuleAlertContainerButton'))

    expect(toJSON()).toBeNull()
  })
})
