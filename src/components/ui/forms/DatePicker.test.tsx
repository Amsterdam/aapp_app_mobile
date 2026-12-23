import {render} from '@testing-library/react-native'
import NativeDatePicker from 'react-native-date-picker'
import {DatePicker} from '@/components/ui/forms/DatePicker'
import {serializeDateTime} from '@/utils/datetime/serializeDateTime'

const mockSetAlert = jest.fn()

jest.mock('react-native-date-picker', () => ({
  __esModule: true,
  default: jest.fn(() => null),
}))
jest.mock('@/store/slices/alert', () => ({
  useAlert: () => ({setAlert: mockSetAlert}),
}))

const mockedDatePicker = jest.mocked(NativeDatePicker)

describe('DatePicker Amsterdam input', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it.each([
    [
      '2027-01-12T14:00:00Z',
      '2027-07-12T14:00:00Z',
      '2027-07-12T15:00:00.000+02:00',
      60,
    ],
    [
      '2027-07-12T13:00:00Z',
      '2028-01-12T13:00:00Z',
      '2028-01-12T15:00:00.000+01:00',
      120,
    ],
  ])(
    'preserves 15:00 when selecting a date across a clock change from %s',
    (initialDate, nativeDate, expectedDate, offsetMinutes) => {
      const onChange = jest.fn<void, [Temporal.ZonedDateTime]>()

      render(
        <DatePicker
          date={new Date(initialDate)}
          mode="datetime"
          onChange={onChange}
        />,
      )
      const props = mockedDatePicker.mock.calls[0][0]

      expect(props.timeZoneOffsetInMinutes).toBe(offsetMinutes)
      props.onDateChange?.(new Date(nativeDate))

      expect(onChange).toHaveBeenCalledTimes(1)
      expect(serializeDateTime(onChange.mock.calls[0][0])).toBe(expectedDate)
    },
  )

  it.each([
    [
      '2027-01-12T14:00:00Z',
      '2026-10-12T14:00:00Z',
      '2027-07-12T14:00:00Z',
      '2026-10-12T15:00:00.000Z',
      '2027-07-12T15:00:00.000Z',
    ],
    [
      '2027-07-12T13:00:00Z',
      '2027-01-12T14:00:00Z',
      '2027-12-12T14:00:00Z',
      '2027-01-12T13:00:00.000Z',
      '2027-12-12T13:00:00.000Z',
    ],
  ])(
    'encodes minimum and maximum bounds using the selected fixed offset from %s',
    (
      initialDate,
      minimumDate,
      maximumDate,
      expectedMinimumDate,
      expectedMaximumDate,
    ) => {
      render(
        <DatePicker
          date={new Date(initialDate)}
          maximumDate={new Date(maximumDate)}
          minimumDate={new Date(minimumDate)}
          mode="datetime"
          onChange={jest.fn()}
        />,
      )
      const props = mockedDatePicker.mock.calls[0][0]

      expect(props.minimumDate?.toISOString()).toBe(expectedMinimumDate)
      expect(props.maximumDate?.toISOString()).toBe(expectedMaximumDate)
    },
  )

  it.each([['2027-03-28T01:30:00Z'], ['2027-10-31T01:30:00Z']])(
    'rejects an unavailable or ambiguous Amsterdam clock time for %s',
    nativeDate => {
      const onChange = jest.fn<void, [Temporal.ZonedDateTime]>()

      render(
        <DatePicker
          date={new Date('2027-01-12T14:00:00Z')}
          mode="datetime"
          onChange={onChange}
        />,
      )
      mockedDatePicker.mock.calls[0][0].onDateChange?.(new Date(nativeDate))

      expect(onChange).not.toHaveBeenCalled()
      expect(mockSetAlert).toHaveBeenCalledWith(
        expect.objectContaining({title: 'Kies een ander tijdstip'}),
      )
    },
  )
})
