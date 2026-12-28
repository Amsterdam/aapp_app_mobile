import {type Meta, type StoryObj} from '@storybook/react-native-web-vite'
import {Fraction} from '@/modules/waste-guide/components/Fraction'
import {FractionCode, type WasteType} from '@/modules/waste-guide/types'
import {loadWasteGuideInlineMap} from '@/storybook/mocks/waste-guide/service'
import {addDateTime} from '@/utils/datetime/addDateTime'
import {formatTemporal} from '@/utils/datetime/formatTemporal'
import {toZonedDateTime} from '@/utils/datetime/toZonedDateTime'

const standardFraction: WasteType = {
  alert: '',
  button_text: null,
  code: FractionCode.Rest,
  curb_rules: 'Zet de zak op de ophaaldag vóór 07.00 uur buiten.',
  days_array: ['maandag'],
  frequency: 'Elke week',
  how: 'Doe restafval in een goed gesloten zak.',
  info_link: 'https://www.amsterdam.nl/afval/',
  label: 'Restafval',
  next_date: formatTemporal(
    addDateTime(toZonedDateTime(), 2, 'day'),
    'YYYY-MM-DD',
  ),
  note: '',
  url: '',
  where: 'In de ondergrondse restafvalcontainer bij u in de buurt.',
}

const meta = {
  component: Fraction,
  tags: ['!autodocs'],
  parameters: {
    controls: {
      disable: true,
    },
  },
} satisfies Meta<typeof Fraction>

export default meta

type Story = StoryObj<typeof meta>

export const Standard: Story = {
  args: {
    fraction: standardFraction,
    testID: 'WasteGuideFraction',
  },
}

export const WithAlertAndNote: Story = {
  args: {
    fraction: {
      ...standardFraction,
      alert: 'Door werkzaamheden is de container tijdelijk niet beschikbaar.',
      note: 'Lever batterijen en elektrische apparaten apart in.',
    },
    testID: 'WasteGuideFraction',
  },
}

export const WithCollectionAction: Story = {
  args: {
    fraction: {
      ...standardFraction,
      button_text: 'Maak een afspraak voor grofvuil',
      code: FractionCode.GA,
      label: 'Grofvuil',
      url: 'https://formulieren.amsterdam.nl/TriplEforms/Directregelen/formulier/nl-NL/evAmsterdam/grofafval.aspx',
    },
    testID: 'WasteGuideFraction',
  },
}

export const WithLinkToMap: Story = {
  loaders: [loadWasteGuideInlineMap],
  args: {
    fraction: {
      curb_rules: '',
      button_text: null,
      label: 'Textiel',
      url: '',
      where: 'De blauwe containers bij u in de buurt',
      code: FractionCode.Textiel,
      how: 'Doe het textiel direct in de container, <b>zonder</b> afvalzak.',
      frequency: null,
      next_date: null,
      days_array: null,
      service_map_id: '7',
      note: '',
      alert: '',
    },

    testID: 'WasteGuideFraction',
  },
}
