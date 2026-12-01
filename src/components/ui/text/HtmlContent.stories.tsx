import {Meta, type StoryObj} from '@storybook/react-native-web-vite'
import {HtmlContent} from './HtmlContent'

export default {
  component: HtmlContent,
  parameters: {
    controls: {
      exclude: ['linkRules', 'transformRules', 'testID'],
    },
  },
} satisfies Meta<typeof HtmlContent>

type Story = StoryObj<typeof HtmlContent>

export const Default: Story = {
  args: {
    content:
      '<div><h3>Bullebak (brug 149)</h3><p>De Bullebak verbindt de Marnixstraat met de Korte Marnixstraat, richting het Haarlemmerplein. De brug kende al lange tijd problemen met openen en sluiten. In de zomer 2018 sprong hij zelfs ineens open. We vervangen nu de monumentale brug helemaal. Dit is een ingewikkelde klus, omdat de brug is ingeklemd tussen kwetsbare kademuren en omgeven door kabels en leidingen. De Bullebak is tijdens de werkzaamheden afgesloten voor trams, bussen en auto’s. Alleen fietsers, voetgangers en de brandweer houden hun doorgang via een tijdelijke hulpbrug. De vervanging van de bruggen is onderdeel van het <a itemtype="1" pagetype="subhome" class="siteLink ptsubhome" resolved="true" href="https://www.amsterdam.nl/projecten/binnenring/">project Binnenring.</a></p><h3 id="h64925969-e5f8-414b-a613-aba46afae0d1">Wanneer</h3><p>De werkzaamheden zijn 12 augustus 2020 gestart en duren tot juni 2023.</p></div>',
    isIntro: false,
  },
}

export const Intro: Story = {
  args: {
    content:
      '<div><h3>Bullebak (brug 149)</h3><p>De Bullebak verbindt de Marnixstraat met de Korte Marnixstraat, richting het Haarlemmerplein.</p> De brug kende al lange tijd problemen met openen en sluiten. In de zomer 2018 sprong hij zelfs ineens open. We vervangen nu de monumentale brug helemaal. Dit is een ingewikkelde klus, omdat de brug is ingeklemd tussen kwetsbare kademuren en omgeven door kabels en leidingen. De Bullebak is tijdens de werkzaamheden afgesloten voor trams, bussen en auto’s. Alleen fietsers, voetgangers en de brandweer houden hun doorgang via een tijdelijke hulpbrug. De vervanging van de bruggen is onderdeel van het <a itemtype="1" pagetype="subhome" class="siteLink ptsubhome" resolved="true" href="https://www.amsterdam.nl/projecten/binnenring/">project Binnenring.</a></p><h3 id="h64925969-e5f8-414b-a613-aba46afae0d1">Wanneer</h3><p>De werkzaamheden zijn 12 augustus 2020 gestart en duren tot juni 2023.</p></div>',
    isIntro: true,
  },
}

export const WithLinkRules: Story = {
  args: {
    content:
      '<div><h3>Bullebak (brug 149)</h3><p>De Bullebak verbindt de Marnixstraat met de Korte Marnixstraat, richting het Haarlemmerplein. De brug kende al lange tijd problemen met openen en sluiten. In de zomer 2018 sprong hij zelfs ineens open. We vervangen nu de monumentale brug helemaal. Dit is een ingewikkelde klus, omdat de brug is ingeklemd tussen kwetsbare kademuren en omgeven door kabels en leidingen. De Bullebak is tijdens de werkzaamheden afgesloten voor trams, bussen en auto’s. Alleen fietsers, voetgangers en de brandweer houden hun doorgang via een tijdelijke hulpbrug. De vervanging van de bruggen is onderdeel van het <a itemtype="1" pagetype="subhome" class="siteLink ptsubhome" resolved="true" href="https://www.amsterdam.nl/projecten/binnenring/">project Binnenring.</a></p><h3 id="h64925969-e5f8-414b-a613-aba46afae0d1">Wanneer</h3><p>De werkzaamheden zijn 12 augustus 2020 gestart en duren tot juni 2023.</p></div>',
    linkRules: [
      {
        find: /Marnixstraat/gi,
        onPress: () => {},
        variant: 'internal',
      },
    ],
  },
}

export const ListWithGeneratedLink: Story = {
  args: {
    content:
      '<ul><li>Recyclepunt</li><li>Breng dit afval naar een Recyclepunt in de buurt.</li><li>Bewaar het afval <strong>goed gescheiden</strong> en breng het naar een Recyclepunt.</li><li>Bekijk ook <a href="https://kaart.amsterdam.nl/recyclepunten">de recyclepuntenkaart</a>.</li></ul>',
    linkRules: [
      {
        find: /Recyclepunt/gi,
        onPress: () => undefined,
        variant: 'internal',
      },
    ],
  },
}

export const WithTransformRules: Story = {
  args: {
    content:
      '<div><h3>Bullebak (brug 149)</h3><p>De Bullebak verbindt de Marnixstraat met de Korte Marnixstraat, richting het Haarlemmerplein. De brug kende al lange tijd problemen met openen en sluiten. In de zomer 2018 sprong hij zelfs ineens open. We vervangen nu de monumentale brug helemaal. Dit is een ingewikkelde klus, omdat de brug is ingeklemd tussen kwetsbare kademuren en omgeven door kabels en leidingen. De Bullebak is tijdens de werkzaamheden afgesloten voor trams, bussen en auto’s. Alleen fietsers, voetgangers en de brandweer houden hun doorgang via een tijdelijke hulpbrug. De vervanging van de bruggen is onderdeel van het <a itemtype="1" pagetype="subhome" class="siteLink ptsubhome" resolved="true" href="https://www.amsterdam.nl/projecten/binnenring/">project Binnenring.</a></p><h3 id="h64925969-e5f8-414b-a613-aba46afae0d1">Wanneer</h3><p>De werkzaamheden zijn 12 augustus 2020 gestart en duren tot juni 2023.</p></div>',
    transformRules: [
      {
        find: /Marnixstraat/gi,
        replace: '<b>Cruquiusweg</b>',
      },
    ],
  },
}
