import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {action} from 'storybook/actions'
import {Text} from 'react-native'
import type {HeaderProps} from './types'
import {HeaderContent} from './HeaderContent'

const navigation = {
  goBack: action('goBack'),
} as HeaderProps['navigation']

const route = {
  key: 'HeaderContentStory',
  name: 'HeaderContentStory',
} as HeaderProps['route']

const SideComponent = () => <Text>More</Text>

const meta = {
  component: HeaderContent,
  render: headerProps => (
    <HeaderContent
      {...headerProps}
      navigation={navigation}
      route={route}
    />
  ),
} satisfies Meta<typeof HeaderContent>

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

export const WithSideComponent: Story = {
  args: {
    options: {
      SideComponent,
      title: 'Mijn Amsterdam',
    },
  },
}
