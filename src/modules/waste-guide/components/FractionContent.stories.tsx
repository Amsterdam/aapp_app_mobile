import {type Meta, type StoryObj} from '@storybook/react-native-web-vite'
import {FractionContent} from '@/modules/waste-guide/components/FractionContent'

export default {
  component: FractionContent,
} satisfies Meta<typeof FractionContent>

type Story = StoryObj<typeof FractionContent>

export const Html: Story = {
  args: {
    content:
      '<p>Breng dit afval naar een <strong>recyclepunt</strong>.</p><p><a href="https://www.amsterdam.nl/afval-hergebruik/">Meer over afval en hergebruik</a></p>',
    testID: 'WasteGuideFractionContent',
  },
}

export const PlainText: Story = {
  args: {
    content: 'Breng dit afval naar een recyclepunt.',
    testID: 'WasteGuideFractionContent',
  },
}
