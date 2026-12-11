import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {Alert} from '@/components/ui/feedback/alert/Alert'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {renderAlerts} from '@/storybook/utils/renderAlerts'
import {alerts} from './alerts'

export default {
  component: Alert,
  parameters: {
    controls: {disable: true},
  },
  tags: ['!autodocs'],
} satisfies Meta<typeof Alert>

export const All: StoryObj<typeof Alert> = {
  render: () => renderAlerts(alerts),
}

export const Failed: StoryObj<typeof Alert> = {
  render: () => renderAlerts(alerts, AlertVariant.negative),
}

export const Success: StoryObj<typeof Alert> = {
  render: () => renderAlerts(alerts, AlertVariant.positive),
}

export const Information: StoryObj<typeof Alert> = {
  render: () => renderAlerts(alerts, AlertVariant.information),
}

export const Warning: StoryObj<typeof Alert> = {
  render: () => renderAlerts(alerts, AlertVariant.warning),
}
