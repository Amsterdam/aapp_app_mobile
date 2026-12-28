import {impactAsync, ImpactFeedbackStyle} from 'expo-haptics'
import {useController, useFormContext} from 'react-hook-form'
import {Platform, StyleSheet, View} from 'react-native'
import {Button} from '@/components/ui/buttons/Button'
import {SingleSelectable} from '@/components/ui/containers/SingleSelectable'
import {DatePicker} from '@/components/ui/forms/DatePicker'
import {TimeDurationSpinner} from '@/components/ui/forms/TimeDurationSpinner'
import {Column} from '@/components/ui/layout/Column'
import {Gutter} from '@/components/ui/layout/Gutter'
import {Row} from '@/components/ui/layout/Row'
import {Track} from '@/components/ui/layout/Track'
import {Icon} from '@/components/ui/media/Icon'
import {Tabs} from '@/components/ui/Tabs'
import {Phrase} from '@/components/ui/text/Phrase'
import {Title} from '@/components/ui/text/Title'
import {useDeviceContext} from '@/hooks/useDeviceContext'
import type {ParkingSessionFormValues} from '@/modules/parking/components/form/ParkingSessionFormProvider'
import {ParkingPermit} from '@/modules/parking/types'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {compareDateTime} from '@/utils/datetime/compareDateTime'
import {formatTimeRangeToDisplay} from '@/utils/datetime/formatTimeRangeToDisplay'
import {formatTimeToDisplay} from '@/utils/datetime/formatTimeToDisplay'
import {diffHours, diffMinutes, endOfDay} from '@/utils/datetime/temporal'

type Props = {
  currentPermit: ParkingPermit
  minimumEndTime?: Temporal.ZonedDateTime
}

export const ParkingSessionDurationTimePicker = ({
  currentPermit,
  minimumEndTime,
}: Props) => {
  const {watch} = useFormContext<ParkingSessionFormValues>()
  const startTime = watch('startTime')
  const {
    field: {value: endTime, onChange},
  } = useController<ParkingSessionFormValues, 'endTime'>({
    name: 'endTime',
  })

  const maximumDateTime =
    currentPermit.max_session_length_in_days === 1
      ? endOfDay(startTime)
      : undefined
  const minimumDateTime = minimumEndTime ?? startTime

  const minHours = diffHours(startTime, minimumDateTime, 'trunc')
  const minMinutes = diffMinutes(
    addDateTime(startTime, minHours, 'hours'),
    minimumDateTime,
    'trunc',
  )

  const {isPortrait} = useDeviceContext()

  return (
    <Track align="around">
      <Column
        gutter="lg"
        halign="center">
        <SingleSelectable>
          <Title
            level="h1"
            text={formatTimeRangeToDisplay(startTime, endTime ?? startTime)}
            textAlign="center"
          />
          <Title
            level="h5"
            text="Parkeertijd"
            textAlign="center"
          />
        </SingleSelectable>
        <Phrase>
          <Icon
            name="clock"
            size="sm"
            testID="ParkingSessionEndTimeIcon"
          />{' '}
          Eindtijd{' '}
          {formatTimeToDisplay(endTime ?? startTime, {includeHoursLabel: true})}
        </Phrase>
      </Column>
      <Gutter height="lg" />
      <Tabs testID="ParkingSessionDurationTimePickerTabs">
        {!!isPortrait && (
          <Tabs.Tab
            accessibilityLabel="Parkeertijd kiezen"
            label="Parkeertijd">
            <Column halign="center">
              <Gutter height="xl" />
              <TimeDurationSpinner
                initialHours={
                  endTime ? diffHours(startTime, endTime, 'trunc') : 0
                }
                initialMinutes={
                  endTime
                    ? diffMinutes(startTime, endTime, 'trunc') -
                      diffHours(startTime, endTime, 'trunc') * 60
                    : 0
                }
                maxHours={
                  currentPermit.max_session_length_in_days === 1
                    ? diffHours(startTime, endOfDay(startTime), 'trunc')
                    : undefined
                }
                maxMinutes={
                  currentPermit.max_session_length_in_days === 1
                    ? diffMinutes(startTime, endOfDay(startTime), 'trunc') -
                      diffHours(startTime, endOfDay(startTime), 'trunc') * 60
                    : undefined
                }
                minHours={minHours}
                minMinutes={minMinutes}
                onChange={(hours, minutes) => {
                  const newEndTime = addDateTime(
                    addDateTime(startTime, hours, 'hour'),
                    minutes,
                    'minute',
                  )

                  onChange(newEndTime)

                  if (Platform.OS === 'ios') {
                    void impactAsync(ImpactFeedbackStyle.Light)
                  }
                }}
              />
              <View style={styles.floatingButtons}>
                <Gutter height="md" />
                <Row
                  align="between"
                  grow={1}>
                  <Button
                    accessibilityLabel="Verminder parkeertijd met 5 minuten"
                    label="-5 min"
                    onPress={() => {
                      const desiredEndTime = endTime
                        ? addDateTime(endTime, -5, 'minute')
                        : undefined

                      const newEndTime =
                        desiredEndTime &&
                        minimumDateTime &&
                        compareDateTime(desiredEndTime, minimumDateTime) < 0
                          ? minimumDateTime
                          : desiredEndTime

                      onChange(newEndTime)
                    }}
                    testID="ParkingSessionDurationDecreaseButton"
                    variant="tertiary"
                  />
                  <Button
                    accessibilityLabel="Verleng parkeertijd met 5 minuten"
                    label="+5 min"
                    onPress={() => {
                      const desiredEndTime = endTime
                        ? addDateTime(endTime, 5, 'minute')
                        : addDateTime(startTime, 5, 'minute')

                      const newEndTime =
                        maximumDateTime &&
                        compareDateTime(desiredEndTime, maximumDateTime) > 0
                          ? maximumDateTime
                          : desiredEndTime

                      onChange(newEndTime)
                    }}
                    testID="ParkingSessionDurationIncreaseButton"
                    variant="tertiary"
                  />
                </Row>
              </View>
              <Gutter height="lg" />
            </Column>
          </Tabs.Tab>
        )}
        <Tabs.Tab
          accessibilityLabel="Eindtijd kiezen"
          label="Eindtijd">
          <DatePicker
            date={new Date((endTime ?? startTime).epochMilliseconds)}
            maximumDate={
              maximumDateTime
                ? new Date(maximumDateTime.epochMilliseconds)
                : undefined
            }
            minimumDate={new Date(minimumDateTime.epochMilliseconds)}
            mode="time"
            onChange={onChange}
            theme="light"
          />
        </Tabs.Tab>
      </Tabs>
    </Track>
  )
}

const styles = StyleSheet.create({
  floatingButtons: {
    position: 'absolute',
    width: '100%',
  },
})
