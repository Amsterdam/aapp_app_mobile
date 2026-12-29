import {useCallback, useEffect, useRef} from 'react'
import type {ScrollView} from 'react-native'
import {Screen} from '@/components/features/screen/Screen'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {PleaseWait} from '@/components/ui/feedback/PleaseWait'
import {SomethingWentWrong} from '@/components/ui/feedback/SomethingWentWrong'
import {SwitchField} from '@/components/ui/forms/SwitchField'
import {Gutter} from '@/components/ui/layout/Gutter'
import {ExternalInlineLink} from '@/components/ui/text/ExternalInlineLink'
import {HtmlContent} from '@/components/ui/text/HtmlContent'
import {Phrase} from '@/components/ui/text/Phrase'
import {Title} from '@/components/ui/text/Title'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {useInitSession} from '@/modules/boat-charging/hooks/useInitSession'
import {useIsLoggedIn} from '@/modules/boat-charging/hooks/useIsLoggedIn'
import {BoatChargingRouteName} from '@/modules/boat-charging/routes'
import {useBoatChargingTermsQuery} from '@/modules/boat-charging/service'
import {setLastApprovedTermsVersionWhileLoggedIn} from '@/modules/boat-charging/slice'
import type {NewSessionFormValues} from '@/modules/boat-charging/types'
import {RedirectKey} from '@/modules/redirects/exports/RedirectKey'

const AGREED_TO_TERMS_ERROR_MESSAGE =
  'Ga akkoord gaan met de voorwaarden om verder te gaan.'

export const BoatChargingTermsAndConditionsScreen = () => {
  const {
    onPress,
    form: {
      handleSubmit,
      setError,
      watch,
      formState: {errors, submitCount},
    },
  } = useInitSession(BoatChargingRouteName.termsAndConditions)

  const {data: terms, isLoading, isError, refetch} = useBoatChargingTermsQuery()
  const dispatch = useDispatch()
  const {isLoggedIn} = useIsLoggedIn()
  const agreedToTerms = watch('approvedTerms')
  const screenRef = useRef<ScrollView>(null)
  const approvedTermsError = errors.approvedTerms?.message

  useEffect(() => {
    if (approvedTermsError) {
      screenRef.current?.scrollToEnd({animated: true})
    }
  }, [approvedTermsError, submitCount])

  const onSubmit = useCallback(
    (params: NewSessionFormValues) => {
      if (!params.approvedTerms || !terms) {
        setError('approvedTerms', {
          type: 'manual',
          message: AGREED_TO_TERMS_ERROR_MESSAGE,
        })

        return
      }

      if (isLoggedIn) {
        dispatch(setLastApprovedTermsVersionWhileLoggedIn(terms.version))
      }

      return onPress(params)
    },
    [terms, isLoggedIn, dispatch, onPress, setError],
  )

  return (
    <Screen
      hasStickyAlert
      ref={screenRef}
      stickyFooter={
        <Box>
          <Button
            isLoading={isLoading}
            label="Bevestigen"
            onPress={isError ? refetch : handleSubmit(onSubmit)}
            testID="BoatChargingTermsAndConditionsScreenSubmitButton"
          />
        </Box>
      }
      testID="BoatChargingTermsAndConditionsScreen">
      <Box grow>
        <Title
          level="h4"
          text="In het kort"
        />
        <Gutter height="sm" />
        {isLoading ? (
          <PleaseWait
            showFeedback
            testID="BoatChargingTermsAndConditionsPleaseWait"
          />
        ) : isError ? (
          <Box insetVertical="md">
            <SomethingWentWrong testID="BoatChargingTermsAndConditionsSomethingWentWrong" />
          </Box>
        ) : (
          !!terms && (
            <HtmlContent
              content={terms.content}
              testID="BoatChargingTermsAndConditionsHtmlContent"
            />
          )
        )}
        <ExternalInlineLink
          redirectKey={RedirectKey.boatChargingTermsAndConditions}
          testID="BoatChargingTermsAndConditionsExternalLink">
          Bekijk alle voorwaarden
        </ExternalInlineLink>

        <Gutter height="xl" />
        <SwitchField
          accessibilityLabel={`Ik ga akkoord met de voorwaarden staat ${agreedToTerms ? 'aan' : 'uit'}`}
          disabled={isLoading || isError}
          label={<Phrase>Ik ga akkoord met de voorwaarden</Phrase>}
          name="approvedTerms"
          rules={{
            required: AGREED_TO_TERMS_ERROR_MESSAGE,
          }}
          testID="BoatChargingTermsAndConditionsSwitch"
        />
      </Box>
    </Screen>
  )
}
