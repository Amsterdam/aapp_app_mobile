import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {setItemAsync} from 'expo-secure-store'
import {FormProvider, useForm} from 'react-hook-form'
import type {MetaArgs} from '@/storybook/types'
import {SecureItemKey} from '@/utils/secureStorage'
import {UpdateDetailsBottomSheetContent} from './UpdateDetailsBottomSheetContent'

type Args = {email?: string; phone?: string}

const meta = {
  component: UpdateDetailsBottomSheetContent,
  render: args => {
    void setItemAsync(SecureItemKey.userPhone, '06-98765643')
    void setItemAsync(SecureItemKey.userEmail, 'oud@amsterdam.nl')
    const form = useForm({
      values: {
        phone: args.phone,
        email: args.email,
      },
    })

    return (
      <FormProvider {...form}>
        <UpdateDetailsBottomSheetContent />
      </FormProvider>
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
} satisfies Meta<MetaArgs<Args>>

export default meta

type Story = StoryObj<typeof meta>

export const EmailAndPhone: Story = {
  args: {
    phone: '0612345678',
    email: 'test@amsterdam.nl',
  },
}
export const EmailOnly: Story = {
  args: {
    phone: undefined,
    email: 'test@amsterdam.nl',
  },
}
export const PhoneOnly: Story = {
  args: {
    phone: '0612345678',
    email: undefined,
  },
}
