import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {createStackNavigator} from '@/app/navigation/createStackNavigator'
import {useScreenOptions} from '@/app/navigation/useScreenOptions'
import {screenConfigLoggedOut} from '@/modules/city-pass/screenConfig'
import {CityPassRouteName} from '../routes'
import {NoCityPassScreen} from './NoCityPass.screen'

const Stack = createStackNavigator()

const meta = {
  component: NoCityPassScreen,
  render: () => (
    <Stack.Navigator screenOptions={useScreenOptions()}>
      <Stack.Screen
        key="removeAllData"
        {...screenConfigLoggedOut[CityPassRouteName.noCityPass]}
      />
    </Stack.Navigator>
  ),
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['!autodocs'],
} satisfies Meta<typeof NoCityPassScreen>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
