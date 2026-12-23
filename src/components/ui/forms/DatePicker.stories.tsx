import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {useState} from 'react'
import {Text, View} from 'react-native'
import {action} from 'storybook/actions'
import {DatePicker} from '@/components/ui/forms/DatePicker'
import {serializeDateTime} from '@/utils/datetime/serializeDateTime'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const metadata = {
  component: DatePicker,
  args: {onChange: action('Amsterdam date changed')},
  render: ({date, onChange, ...pickerProperties}) => {
    const [selectedDate, setSelectedDate] = useState(date)

    return (
      <View>
        <DatePicker
          {...pickerProperties}
          date={selectedDate}
          onChange={value => {
            setSelectedDate(new Date(value.epochMilliseconds))
            onChange(value)
          }}
        />
        <Text>{serializeDateTime(toZonedDateTime(selectedDate))}</Text>
      </View>
    )
  },
} satisfies Meta<typeof DatePicker>

export default metadata
type Story = StoryObj<typeof metadata>

export const WinterTime: Story = {
  args: {
    date: new Date('2027-01-12T14:00:00Z'),
    mode: 'datetime',
    theme: 'light',
  },
}

export const SummerTime: Story = {
  args: {
    date: new Date('2027-07-12T13:00:00Z'),
    mode: 'datetime',
    theme: 'light',
  },
}

export const ClockChange: Story = {
  args: {
    date: new Date('2027-03-27T14:00:00Z'),
    mode: 'datetime',
    theme: 'light',
  },
}

export const SeasonalBounds: Story = {
  args: {
    date: new Date('2027-01-12T14:00:00Z'),
    maximumDate: new Date('2027-07-12T14:00:00Z'),
    minimumDate: new Date('2026-10-12T14:00:00Z'),
    mode: 'datetime',
    theme: 'light',
  },
}
