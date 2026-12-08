import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {useEffect} from 'react'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {ModuleAlerts} from '@/components/ui/feedback/alert/ModuleAlerts'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {ModuleSlug} from '@/modules/generated/slugs.generated'
import type {ModuleAlert} from '@/modules/types'
import {clearModuleAlerts, initModuleAlerts} from '@/store/slices/moduleAlerts'

const informationAlert: ModuleAlert = {
  body: 'Gepland onderhoud vindt plaats op zondag tussen 02.00 en 04.00 uur.',
  title: 'Tijdelijk onderhoud',
  type: AlertVariant.information,
}

const informationWithUrlAlert: ModuleAlert = {
  body: 'Gepland onderhoud vindt plaats op zondag tussen 02.00 en 04.00 uur.',
  title: 'Tijdelijk onderhoud',
  type: AlertVariant.information,
  url: 'https://google.com',
  urlLabel: 'Lees meer',
}

const warningAlert: ModuleAlert = {
  body: 'Door een storing is deze dienst tijdelijk niet beschikbaar.',
  title: 'Dienst tijdelijk niet beschikbaar',
  type: AlertVariant.warning,
}

type ModuleAlertsStoryProps = {
  alerts: Array<ModuleAlert>
  moduleSlug: ModuleSlug
}

const ModuleAlertsStory = ({alerts, moduleSlug}: ModuleAlertsStoryProps) => {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(clearModuleAlerts(moduleSlug))
    dispatch(initModuleAlerts([moduleSlug, alerts]))

    return () => {
      dispatch(clearModuleAlerts(moduleSlug))
    }
  }, [alerts, dispatch, moduleSlug])

  return <ModuleAlerts moduleSlug={moduleSlug} />
}

const renderAlerts =
  (alerts: Array<ModuleAlert>) =>
  ({moduleSlug}: {moduleSlug: ModuleSlug}) => (
    <ModuleAlertsStory
      alerts={alerts}
      moduleSlug={moduleSlug}
    />
  )

const meta = {
  argTypes: {
    moduleSlug: {
      table: {
        disable: true,
      },
    },
  },
  component: ModuleAlerts,
  tags: ['!autodocs'],
} satisfies Meta<typeof ModuleAlerts>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    moduleSlug: ModuleSlug.parking,
  },
  render: renderAlerts([informationAlert, warningAlert]),
}

export const InformationAlert: Story = {
  args: {
    moduleSlug: ModuleSlug.parking,
  },
  render: renderAlerts([informationAlert]),
}

export const WarningAlert: Story = {
  args: {
    moduleSlug: ModuleSlug.parking,
  },
  render: renderAlerts([warningAlert]),
}

export const ModuleAlertWithUrl: Story = {
  args: {
    moduleSlug: ModuleSlug.parking,
  },
  render: renderAlerts([informationWithUrlAlert]),
}
