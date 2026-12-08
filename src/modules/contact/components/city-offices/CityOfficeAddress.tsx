import {Column} from '@/components/ui/layout/Column'
import {MetaDataCard} from '@/components/ui/MetaDataCard'
import {ExternalInlineLink} from '@/components/ui/text/ExternalInlineLink'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Phrase} from '@/components/ui/text/Phrase'
import {Title} from '@/components/ui/text/Title'
import {
  getAddressLine1,
  getAddressLine2,
} from '@/modules/address/exports/utils/addDerivedAddressFields'
import type {CityOffice} from '@/modules/contact/types'

type Props = Pick<CityOffice, 'address' | 'addressContent' | 'directionsUrl'>

export const CityOfficeAddress = ({
  address,
  addressContent,
  directionsUrl,
}: Props) => (
  <Column gutter="md">
    <MetaDataCard
      actions={
        !!directionsUrl && (
          <ExternalInlineLink
            testID="ContactSeeRouteExternalLinkButton"
            url={directionsUrl}>
            Route openen
          </ExternalInlineLink>
        )
      }
      iconName="map-marker"
      testID="ContactCityOfficeLocationCard"
      title={'Adres'}>
      <Phrase accessible={false}>{getAddressLine1(address)}</Phrase>
      <Phrase accessible={false}>{getAddressLine2(address)}</Phrase>
    </MetaDataCard>
    {!!addressContent && (
      <>
        <Title
          level="h5"
          text={addressContent.title}
        />
        <Paragraph>{addressContent.html}</Paragraph>
      </>
    )}
  </Column>
)
