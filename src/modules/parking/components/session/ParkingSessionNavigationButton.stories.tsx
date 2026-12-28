import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import type {ComponentProps} from 'react'
import {ParkingSessionNavigationButton} from '@/modules/parking/components/session/ParkingSessionNavigationButton'
import {permitMock} from '@/modules/parking/mocks/permit.mock'
import {
  ParkingSessionStatus,
  type ParkingSession,
  type VisitorParkingSession,
} from '@/modules/parking/types'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {
  endOfMonth,
  endOfYear,
  startOfDay,
  startOfMonth,
  startOfYear,
} from '@/utils/datetime/temporal'
import {toISOString} from '@/utils/datetime/toISOString'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'
import {withTimeFields} from '@/utils/datetime/withTimeFields'

const MOCK_PARKING_SESSION: ParkingSession = {
  vehicle_id: 'ABC123',
  visitor_name: 'John Doe',
  created_date_time: '2026-06-16T12:12:00+01:00',
  end_date_time: '2026-06-16T14:46:00+01:00',
  no_endtime: false,
  is_cancelled: false,
  is_paid: false,
  parking_cost: {
    currency: '',
    value: 0,
  },
  ps_right_id: 0,
  remaining_time: 0,
  report_code: '',
  start_date_time: '2026-06-16T12:12:00+01:00',
  status: ParkingSessionStatus.planned,
}

const MOCK_VISITOR_PARKING_SESSION: VisitorParkingSession = {
  vehicle_id: 'ABC123',
  visitor_name: 'John Doe',
  end_date_time: '2026-06-26T12:13:00+01:00',
  no_endtime: false,
  ps_right_id: 0,
  remaining_time: 0,
  report_code: '',
  start_date_time: '2026-06-26T12:12:00+01:00',
  status: ParkingSessionStatus.planned,
}

type StoryArgs = ComponentProps<typeof ParkingSessionNavigationButton> & {
  endTime?: number
  startTime: number
}

const determineStatus = (
  startTime: string,
  endTime?: string,
): ParkingSessionStatus => {
  const now = toZonedDateTime()
  const startIsBeforeNow = compareDateTime(toZonedDateTime(startTime), now) < 0
  const endTimeIsAfterNow =
    !!endTime && compareDateTime(toZonedDateTime(endTime), now) > 0

  if (startIsBeforeNow && endTimeIsAfterNow) {
    return ParkingSessionStatus.active
  }

  if (startIsBeforeNow && !endTimeIsAfterNow) {
    return ParkingSessionStatus.completed
  }

  return ParkingSessionStatus.planned
}

const meta = {
  component: ParkingSessionNavigationButton,
  render: ({parkingSession, startTime, endTime}) => (
    <ParkingSessionNavigationButton
      parkingSession={{
        ...parkingSession,
        start_date_time: toISOString(toZonedDateTime(startTime)),
        end_date_time:
          endTime === undefined
            ? parkingSession.end_date_time
            : toISOString(toZonedDateTime(endTime)),
      }}
    />
  ),
  parameters: {
    controls: {
      exclude: ['parkingSession'],
      sort: 'none',
    },
  },
  argTypes: {
    startTime: {
      control: 'date',
    },
    endTime: {
      control: 'date',
    },
  },
} satisfies Meta<StoryArgs>

export default meta

type Story = StoryObj<typeof meta>

type SessionOptions = {
  maxDuration?: number
  noEndTime?: boolean
  overruleStatus?: boolean
  status?: ParkingSessionStatus
  visitor?: boolean
}

const today = startOfDay(toZonedDateTime())

const createStory = (
  startDateTime: string,
  endDateTime: string,
  {
    maxDuration = 1,
    noEndTime = false,
    status = ParkingSessionStatus.planned,
    visitor = false,
    overruleStatus = false,
  }: SessionOptions = {},
): Story => ({
  args: {
    startTime: toZonedDateTime(startDateTime).epochMilliseconds,
    endTime: noEndTime
      ? undefined
      : toZonedDateTime(endDateTime).epochMilliseconds,
    parkingSession: {
      ...(visitor ? MOCK_VISITOR_PARKING_SESSION : MOCK_PARKING_SESSION),
      start_date_time: startDateTime,
      end_date_time: noEndTime ? '' : endDateTime,
      no_endtime: noEndTime,
      status:
        overruleStatus || noEndTime
          ? status
          : determineStatus(startDateTime, endDateTime),
    },
  },
  parameters: {
    parking: {
      currentPermit: {
        ...permitMock,
        max_session_length_in_days: maxDuration,
        no_endtime: noEndTime,
      },
    },
  },
})

const createSameDayStory = (
  dayOffset: number,
  options?: SessionOptions,
): Story => {
  const date = addDateTime(today, dayOffset, 'day')

  return createStory(
    formatTemporal(withTimeFields(date, {hours: 10, minutes: 12, seconds: 0})),
    formatTemporal(withTimeFields(date, {hours: 12, minutes: 46, seconds: 0})),
    options,
  )
}

export const Default: Story = createSameDayStory(0)
export const Tomorrow: Story = createSameDayStory(1)
export const Yesterday: Story = createSameDayStory(-1)
export const Past: Story = createSameDayStory(-10)
export const Future: Story = createSameDayStory(10)

export const PreviousYear: Story = createStory(
  formatTemporal(
    withTimeFields(addDateTime(today, -1, 'year'), {
      hours: 10,
      minutes: 12,
      seconds: 0,
    }),
  ),
  formatTemporal(
    withTimeFields(addDateTime(today, -1, 'year'), {
      hours: 12,
      minutes: 46,
      seconds: 0,
    }),
  ),
)
export const NextYear: Story = createStory(
  formatTemporal(
    withTimeFields(addDateTime(today, 1, 'year'), {
      hours: 10,
      minutes: 12,
      seconds: 0,
    }),
  ),
  formatTemporal(
    withTimeFields(addDateTime(today, 1, 'year'), {
      hours: 12,
      minutes: 46,
      seconds: 0,
    }),
  ),
)

export const OvernightYesterday: Story = createStory(
  formatTemporal(
    withTimeFields(addDateTime(today, -1, 'day'), {
      hours: 22,
      minutes: 12,
      seconds: 0,
    }),
  ),
  formatTemporal(withTimeFields(today, {hours: 2, minutes: 46, seconds: 0})),
)
export const OvernightToday: Story = createStory(
  formatTemporal(withTimeFields(today, {hours: 22, minutes: 12, seconds: 0})),
  formatTemporal(
    withTimeFields(addDateTime(today, 1, 'day'), {
      hours: 2,
      minutes: 46,
      seconds: 0,
    }),
  ),
)
export const OvernightTomorrow: Story = createStory(
  formatTemporal(
    withTimeFields(addDateTime(today, 1, 'day'), {
      hours: 22,
      minutes: 12,
      seconds: 0,
    }),
  ),
  formatTemporal(
    withTimeFields(addDateTime(today, 2, 'day'), {
      hours: 2,
      minutes: 46,
      seconds: 0,
    }),
  ),
)
export const MonthBoundary: Story = createStory(
  formatTemporal(
    withTimeFields(endOfMonth(today), {hours: 22, minutes: 12, seconds: 0}),
  ),
  formatTemporal(
    withTimeFields(startOfMonth(addDateTime(today, 1, 'month')), {
      hours: 2,
      minutes: 46,
      seconds: 0,
    }),
  ),
)
export const YearBoundary: Story = createStory(
  formatTemporal(
    withTimeFields(endOfYear(today), {hours: 22, minutes: 12, seconds: 0}),
  ),
  formatTemporal(
    withTimeFields(startOfYear(addDateTime(today, 1, 'year')), {
      hours: 2,
      minutes: 46,
      seconds: 0,
    }),
  ),
)

export const ActiveUntilToday: Story = createSameDayStory(0, {
  status: ParkingSessionStatus.active,
  overruleStatus: true,
})
export const ActiveUntilTomorrow: Story = createStory(
  formatTemporal(withTimeFields(today, {hours: 10, minutes: 12, seconds: 0})),
  formatTemporal(
    withTimeFields(addDateTime(today, 1, 'day'), {
      hours: 12,
      minutes: 46,
      seconds: 0,
    }),
  ),
  {status: ParkingSessionStatus.active},
)

export const ActiveWithoutEndTimeToday: Story = createSameDayStory(0, {
  status: ParkingSessionStatus.active,
  noEndTime: true,
})

export const ActiveWithoutEndTimePast: Story = createSameDayStory(-10, {
  status: ParkingSessionStatus.active,
  noEndTime: true,
})
