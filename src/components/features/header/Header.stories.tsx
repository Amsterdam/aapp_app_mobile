import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {action} from 'storybook/actions'
import {Header} from './Header'
import type {HeaderProps} from './types'

const navigation = {
  goBack: action('goBack'),
} as HeaderProps['navigation']

const route = {
  key: 'HeaderStory',
  name: 'HeaderStory',
} as HeaderProps['route']

const meta = {
  component: Header,
  args: {
    navigation,
    route,
  },
  argTypes: {
    backgroundColor: {
      type: 'string',
    },
  },
} satisfies Meta<typeof Header>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    options: {
      title: 'Mijn Amsterdam',
    },
  },
}

export const WithBackButton: Story = {
  args: {
    back: {},
    options: {
      title: 'Mijn Amsterdam',
    },
  },
}
