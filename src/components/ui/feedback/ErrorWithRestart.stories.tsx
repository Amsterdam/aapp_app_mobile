import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {ErrorWithRestart} from './ErrorWithRestart'

const meta = {
  component: ErrorWithRestart,
} satisfies Meta<typeof ErrorWithRestart>

export default meta

type Story = StoryObj<typeof ErrorWithRestart>

export const Default: Story = {}
