import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {Text} from 'react-native'
import {HeaderBase} from './HeaderBase'

const meta = {
  component: HeaderBase,
  argTypes: {
    backgroundColor: {
      type: 'string',
    },
  },
} satisfies Meta<typeof HeaderBase>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: <Text>Header content</Text>,
  },
}

export const WithBackgroundColor: Story = {
  args: {
    backgroundColor: '#ffffff',
    children: <Text>Header content</Text>,
  },
}

export const WithoutHorizontalInsets: Story = {
  args: {
    children: <Text>Header content</Text>,
    disableHorizontalInsets: true,
  },
}
