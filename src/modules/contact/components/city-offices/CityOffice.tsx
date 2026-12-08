import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {VisitingHours} from '@/components/features/opening-times/VisitingHours'
import {VisitingHoursExceptions} from '@/components/features/opening-times/VisitingHoursExceptions'
import {VisitingHoursToday} from '@/components/features/opening-times/VisitingHoursToday'
import {ExternalLinkButton} from '@/components/ui/buttons/ExternalLinkButton'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {Column} from '@/components/ui/layout/Column'
import {InlineLink} from '@/components/ui/text/InlineLink'
import {Paragraph} from '@/components/ui/text/Paragraph'
import {Title} from '@/components/ui/text/Title'
import {useSelector} from '@/hooks/redux/useSelector'
import {CityOfficeAddress} from '@/modules/contact/components/city-offices/CityOfficeAddress'
import {useGetCityOfficesQuery} from '@/modules/contact/service'
import {selectCityOffice} from '@/modules/contact/slice'

export const CityOffice = () => {
  const selectedCityOfficeId = useSelector(selectCityOffice)
  const {
    data: cityOffices,
    isLoading,
    refetch,
    startedTimeStamp,
  } = useGetCityOfficesQuery()
  const {open: openBottomSheet} = useBottomSheet()

  if (isLoading) {
    return (
      <PleaseWait
        startedTimeStamp={startedTimeStamp}
        testID="ContactCityOfficesLoadingSpinner"
      />
    )
  }

  const cityOfficeId = selectedCityOfficeId ?? cityOffices?.[0]?.identifier
  const cityOffice = cityOffices?.find(c => c.identifier === cityOfficeId)

  if (!cityOffice) {
    return (
      <SomethingWentWrong
        inset="md"
        retryFn={refetch}
        testID="ContactCityOfficeSomethingWentWrong"
        text="Door een technische storing is het Stadsloket niet te zien. Probeer het later nog eens."
        title=""
      />
    )
  }

  const {
    title,
    address,
    appointment,
    addressContent,
    directionsUrl,
    visitingHours,
    visitingHoursContent,
  } = cityOffice

  return (
    <Box>
      <Column gutter="lg">
        <Column gutter="sm">
          <Title
            level="h1"
            text={title}
          />
          <InlineLink
            onPress={() => openBottomSheet()}
            testID="ContactCityOfficeContextSwitchButton"
            variant="disclosure">
            Kies een ander stadsloket
          </InlineLink>
        </Column>
        <CityOfficeAddress
          address={address}
          addressContent={addressContent}
          directionsUrl={directionsUrl}
        />
        <VisitingHoursToday
          testID="ContactVisitingHoursCard"
          visitingHours={visitingHours.regular}
          visitingHoursExceptions={visitingHours.exceptions}
        />
        <VisitingHoursExceptions
          testID="ContactVisitingHoursCard"
          visitingHoursExceptions={visitingHours.exceptions}
        />
        <VisitingHours
          testID="ContactVisitingHoursCard"
          visitingHours={visitingHours.regular}
          visitingHoursContent={visitingHoursContent}
        />
        {!!appointment && (
          <Column gutter="md">
            <Title
              level="h3"
              text="Afspraak"
            />
            <Paragraph testID="ContactMakeAppointmentParagraph">
              {appointment.text}
            </Paragraph>
            <ExternalLinkButton
              accessibilityHint="Opent een link naar een formulier voor het maken van een afspraak."
              label="Maak een afspraak"
              testID="ContactMakeAppointmentExternalLinkButton"
              url={appointment.url}
            />
          </Column>
        )}
      </Column>
    </Box>
  )
}
