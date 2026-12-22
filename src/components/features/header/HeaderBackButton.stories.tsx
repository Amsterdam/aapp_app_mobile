import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {action} from 'storybook/actions'
import {HeaderBackButton} from './HeaderBackButton'

const meta = {
  component: HeaderBackButton,
} satisfies Meta<typeof HeaderBackButton>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    onPress: action('onPress'),
  },
}

export const Small: Story = {
  args: {
    iconSize: 'md',
    onPress: action('onPress'),
  },
}
