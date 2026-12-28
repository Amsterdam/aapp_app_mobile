import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {Divider} from './Divider'

const meta = {
  component: Divider,
} satisfies Meta<typeof Divider>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    color: 'default',
    height: 'sm',
  },
}

export const Thick: Story = {
  args: {
    color: 'default',
    height: 'md',
  },
}
