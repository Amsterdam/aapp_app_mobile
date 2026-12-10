import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {Phrase} from '@/components/ui/text/Phrase'
import pressableArgTypes from '@/storybook/utils/pressable-arg-types'
import {InlineLink} from './InlineLink'

const meta = {
  component: InlineLink,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/HUuOrfCRCitJNEJh6bf9Ai/Amsterdam-app---productie?node-id=3048-3307&t=VY39yWQ7u1ZmWHKc-4',
    },
    controls: {
      include: ['children', 'variant', 'isInline', 'isInverse'],
    },
  },
  argTypes: {
    onPress: pressableArgTypes.onPress,
  },
} satisfies Meta<typeof InlineLink>

export default meta

type Story = StoryObj<typeof InlineLink>

/**
 * Navigates to another screen within the app.
 */
export const Internal: Story = {
  args: {
    accessibilityLabel: 'Navigeer naar meer informatie.',
    children: 'Interne link',
    variant: 'internal',
    testID: 'actionLink',
  },
}

export const EmbeddedInText: Story = {
  args: {
    children: 'voorwaarden',
    isInline: true,
    testID: 'embeddedLink',
    variant: 'external',
  },
  render: storyArguments => (
    <Phrase>
      Lees de <InlineLink {...storyArguments} /> voordat je verdergaat.
    </Phrase>
  ),
}

/**
 * Opens a link outside the app.
 */
export const External: Story = {
  args: {
    accessibilityHint: 'Opent in webbrowser.',
    children: 'Externe link',
    variant: 'external',
    testID: 'actionLink',
  },
}

/**
 * Performs an action within the app.
 */
export const Action: Story = {
  args: {
    children: 'Action',
    variant: 'action',
    actionIcon: {
      name: 'download',
    },
    testID: 'actionLink',
  },
}

/**
 * Opens additional content or a choice in a bottom sheet. When used to change the active context, the label must clearly state what the user can choose or change (context selector).
 */
export const Disclosure: Story = {
  args: {
    children: 'Kies een ander ...',
    variant: 'disclosure',
    testID: 'actionLink',
  },
}
