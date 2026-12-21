import {ConversationEntry} from 'react-native-salesforce-messaging-in-app/src/NativeSalesforceMessagingInApp'
import {ChatSystemEntry} from '@/modules/chat/components/ChatSystemEntry'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

type Props = {
  firstMessage?: ConversationEntry
}

export const ChatStartTime = ({firstMessage}: Props) => (
  <ChatSystemEntry
    icon={{name: 'speech-balloon-ellipsis'}}
    testID="ChatStartingTimeEntry"
    text="Chat gestart"
    timestamp={
      firstMessage?.timestamp ??
      Math.floor(toZonedDateTime().epochMilliseconds / 1000)
    }
  />
)
