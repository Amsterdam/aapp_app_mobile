import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {FormProvider, useForm} from 'react-hook-form'
import type {MetaArgs} from '@/storybook/types'
import {SaveDetailsBottomSheetContent} from './SaveDetailsBottomSheetContent'

type Args = {email?: string; phone?: string}

const meta = {
  component: SaveDetailsBottomSheetContent,
  render: args => {
    const form = useForm({
      values: {
        phone: args.phone,
        email: args.email,
      },
    })

    return (
      <FormProvider {...form}>
        <SaveDetailsBottomSheetContent />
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
