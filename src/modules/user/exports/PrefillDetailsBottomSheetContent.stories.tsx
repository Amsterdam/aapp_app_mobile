import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {setItemAsync} from 'expo-secure-store'
import type {MetaArgs} from '@/storybook/types'
import {SecureItemKey} from '@/utils/secureStorage'
import {PrefillDetailsBottomSheetContent} from './PrefillDetailsBottomSheetContent'

type Args = {email?: string; phone?: string}

const meta = {
  component: PrefillDetailsBottomSheetContent,
  render: ({phone, email, ...args}) => {
    void setItemAsync(SecureItemKey.userPhone, phone ?? '')
    void setItemAsync(SecureItemKey.userEmail, email ?? '')

    return (
      <PrefillDetailsBottomSheetContent
        {...args}
        key={(phone ?? '') + (email ?? '')}
      />
    )
  },
  argTypes: {
    phone: {
      control: {type: 'text'},
    },
    email: {
      control: {type: 'text'},
    },
  },
} satisfies Meta<
  MetaArgs<Args & Parameters<typeof PrefillDetailsBottomSheetContent>[0]>
>

export default meta

type Story = StoryObj<typeof meta>

export const EmailAndPhone: Story = {
  args: {
    phone: '0612345678',
    email: 'test@amsterdam.nl',
    callback: () => null,
  },
}
export const EmailOnly: Story = {
  args: {
    phone: undefined,
    email: 'test@amsterdam.nl',
    callback: () => null,
  },
}
export const PhoneOnly: Story = {
  args: {
    phone: '0612345678',
    email: undefined,
    callback: () => null,
  },
}
