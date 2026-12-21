import {useEffect, useState} from 'react'
import {Box} from '@/components/ui/containers/Box'
import {Center} from '@/components/ui/layout/Center'
import {Column} from '@/components/ui/layout/Column'
import {Icon} from '@/components/ui/media/Icon'
import {Phrase} from '@/components/ui/text/Phrase'
import {type TestProps} from '@/components/ui/types'
import {diffSeconds} from '@/utils/datetime/temporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

type Props = {
  grow?: boolean
} & TestProps &
  Or<
    {
      /**
       * Add a timestamp to start a timer which shows textual loading timeout feedback.
       */
      startedTimeStamp?: number
    },
    {
      /**
       * Starts a timer from time of mount (as ref) and show textual loading timeout feedback.
       */
      showFeedback?: true
    }
  >

const FIRST_TIMEOUT_VALUE = 5
const SECOND_TIMEOUT_VALUE = 15

const getElapsedTimeFeedback = (elapsedTime: number) => {
  if (
    elapsedTime >= FIRST_TIMEOUT_VALUE &&
    elapsedTime < SECOND_TIMEOUT_VALUE
  ) {
    return 'Gegevens worden geladen'
  } else if (elapsedTime >= SECOND_TIMEOUT_VALUE) {
    return 'Dit duurt langer dan normaal. \nWe zijn nog bezig.'
  }
}

export const PleaseWait = ({
  grow,
  startedTimeStamp,
  showFeedback,
  testID,
}: Props) => {
  const [elapsedTime, setElapsedTime] = useState(0)
  const [startTime] = useState(() => (showFeedback ? Date.now() : null))

  useEffect(() => {
    const countFrom = startedTimeStamp || startTime

    if (!countFrom) {
      return
    }

    const interval = setInterval(() => {
      setElapsedTime(
        Math.abs(
          diffSeconds(toZonedDateTime(), toZonedDateTime(countFrom), 'trunc'),
        ),
      )
    }, 1000)

    return () => {
      clearInterval(interval)
    }
  }, [startedTimeStamp, startTime])

  const feedback = getElapsedTimeFeedback(elapsedTime)

  return (
    <Center grow={grow}>
      <Box>
        <Column gutter="md">
          <Icon
            color="link"
            name="spinner"
            size="lg"
            testID={testID}
          />
          {!!feedback && (
            <Phrase
              testID="PleaseWaitFeedbackPhrase"
              textAlign="center">
              {feedback}
            </Phrase>
          )}
        </Column>
      </Box>
    </Center>
  )
}
