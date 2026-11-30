import {useCallback, useEffect, useMemo, useRef, useState, type FC} from 'react'
import {FormProvider, useForm} from 'react-hook-form'
import {Platform} from 'react-native'
import {WebViewMessageEvent} from 'react-native-webview'
import {NavigationProps} from '@/app/navigation/types'
import {BottomSheet} from '@/components/features/bottom-sheet/BottomSheet'
import {useBottomSheet} from '@/components/features/bottom-sheet/hooks/useBottomSheet'
import {Screen} from '@/components/features/screen/Screen'
import {WebView, type WebViewRef} from '@/components/ui/containers/WebView'
import {useBlurEffect} from '@/hooks/navigation/useBlurEffect'
import {usePermission} from '@/hooks/permissions/usePermission'
import {useGetSecureItem} from '@/hooks/secureStorage/useGetSecureItem'
import {useBoolean} from '@/hooks/useBoolean'
import {useOnAndroidBackPress} from '@/hooks/useOnAndroidBackPress'
import {useUrlForEnv} from '@/hooks/useUrlForEnv'
import {reportProblemExternalLinks} from '@/modules/report-problem/external-links'
import {useAlertBeforeNavigation} from '@/modules/report-problem/hooks/useAlertBeforeNavigation'
import {useOnNavigationStateChange} from '@/modules/report-problem/hooks/useOnNavigationStateChange'
import {ReportProblemRouteName} from '@/modules/report-problem/routes'
import {Survey} from '@/modules/survey/exports/Survey'
import {useOpenBottomsheetIfSurveyShouldShow} from '@/modules/survey/exports/useOpenBottomsheetIfSurveyShouldShow'
import {PrefillDetailsBottomSheetContent} from '@/modules/user/exports/PrefillDetailsBottomSheetContent'
import {SaveDetailsBottomSheetContent} from '@/modules/user/exports/SaveDetailsBottomSheetContent'
import {UpdateDetailsBottomSheetContent} from '@/modules/user/exports/UpdateDetailsBottomSheetContent'
import {devLog} from '@/processes/development'
import {
  PiwikAction,
  useTrackEvents,
} from '@/processes/logging/hooks/useTrackEvents'
import {Permissions} from '@/types/permissions'
import {SecureItemKey} from '@/utils/secureStorage'

type Props = NavigationProps<ReportProblemRouteName.reportProblemWebView>

enum ReportProblemBottomsheetVariants {
  prefillDetails = 'prefillDetails',
  saveDetails = 'saveDetails',
  survey = 'survey',
  updateDetails = 'updateDetails',
}

const injectedJavaScript = `
  window.postMessage = function(data) {
    window.ReactNativeWebView.postMessage(data);
  };

  const phoneSelector = 'input[type="tel"]';
  const emailSelector = 'input[type="email"]';

  let telFilled = false;
  let emailFilled = false;

  function handleInputChange(e, type) {
    window.postMessage(JSON.stringify({ type, message: e.target.value }));
  }

  function handlePhoneInput(e) {
    handleInputChange(e, 'phone');
  }

  function handleEmailInput(e) {
    handleInputChange(e, 'email');
  }

  function subscribeToInputChangesIfVisible(selector, handler) {
    const input = document.querySelector(selector);
    if (input) {
      window.postMessage('Subscribing to input changes for selector: ' + selector);
      input.removeEventListener("input", handler);
      input.addEventListener("input", handler);
    }
    return !!input;
  }

  function detectInputFieldsVisible() {
    // Delay to ensure elements are rendered
    setTimeout(() => {
      window.postMessage('Checking for inputs');
      const phoneVisible = subscribeToInputChangesIfVisible(phoneSelector, handlePhoneInput)
      const emailVisible = subscribeToInputChangesIfVisible(emailSelector, handleEmailInput)
      if (phoneVisible || emailVisible) {
        window.postMessage(JSON.stringify({ type: 'inputVisible' }));
      }
    }, 100);
  }
  // Initial check
  detectInputFieldsVisible();
  // Observe DOM changes
  const observer = new MutationObserver(detectInputFieldsVisible);
  observer.observe(document.body, { childList: true, subtree: true });

  `

const signalsCloseMessage = 'signals/close'

type FormValues = {
  email: string
  phone: string
}

export const ReportProblemWebViewScreen = ({navigation}: Props) => {
  const reportProblemUrl = useUrlForEnv(reportProblemExternalLinks)
  const [hasFinishedAtLeastOnce, setHasFinishedAtLeastOnce] = useState(false)
  const {trackCustomEvent} = useTrackEvents()
  const open = useOpenBottomsheetIfSurveyShouldShow('report-problem')
  const {open: openBottomSheet} = useBottomSheet()
  const {item: storedEmail} = useGetSecureItem(SecureItemKey.userEmail)
  const {item: storedPhone} = useGetSecureItem(SecureItemKey.userPhone)
  const {requestPermission} = usePermission(Permissions.camera)

  const onBlur = useCallback(() => {
    trackCustomEvent(
      hasFinishedAtLeastOnce
        ? 'ReportProblemFinishedBlur'
        : 'ReportProblemNotFinishedBlur',
      PiwikAction.blur,
    )
  }, [hasFinishedAtLeastOnce, trackCustomEvent])

  const {
    value: askedPrefill,
    enable: setAskedPrefill,
    disable: setNotAskedPrefill,
  } = useBoolean()

  useBlurEffect(onBlur)

  const isEndUrl = useRef(false)

  const form = useForm<FormValues>()
  const {setValue, getValues} = form
  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      const {data} = event.nativeEvent

      if (data === signalsCloseMessage) {
        trackCustomEvent('ReportProblemCloseButton', PiwikAction.buttonPress)
        isEndUrl.current = true
        navigation.getParent()?.goBack()
      } else if (data.startsWith('{')) {
        try {
          const parsedData = JSON.parse(data) as {
            message?: string
            type?: string
          }

          if ('type' in parsedData && parsedData.type) {
            switch (parsedData.type) {
              case 'phone':
                devLog('Phone input changed:', parsedData.message)
                setValue('phone', parsedData.message ?? '')
                break
              case 'email':
                devLog('Email input changed:', parsedData.message)
                setValue('email', parsedData.message ?? '')
                break
              case 'inputVisible':
                devLog('Input fields are visible', {storedPhone, storedEmail})

                if (!askedPrefill) {
                  devLog('Prefill', {storedPhone, storedEmail})
                  openBottomSheet(
                    ReportProblemBottomsheetVariants.prefillDetails,
                  )
                }

                setAskedPrefill()
                break
              default:
                devLog('Unhandled input type:', parsedData.type)
                break
            }
          }
        } catch (error) {
          devLog('Failed to parse WebView message:', data, error)
        }
      } else {
        devLog('WebView message:', data)
      }
    },
    [
      trackCustomEvent,
      navigation,
      setValue,
      storedPhone,
      storedEmail,
      askedPrefill,
      setAskedPrefill,
      openBottomSheet,
    ],
  )

  const onEndUrl = useCallback(() => {
    const {email: inputEmail, phone: inputPhone} = getValues()
    const shouldAskSaveEmail = inputEmail !== storedEmail && !!inputEmail
    const shouldAskSavePhone = inputPhone !== storedPhone && !!inputPhone

    if (shouldAskSaveEmail || shouldAskSavePhone) {
      if (!!storedEmail || !!storedPhone) {
        openBottomSheet(ReportProblemBottomsheetVariants.updateDetails)
      } else {
        openBottomSheet(ReportProblemBottomsheetVariants.saveDetails)
      }
    }

    setNotAskedPrefill()
  }, [getValues, storedEmail, storedPhone, setNotAskedPrefill, openBottomSheet])

  const canGoBack = useRef<boolean>(false)
  const onNavigationStateChange = useOnNavigationStateChange(
    navigation,
    canGoBack,
    reportProblemUrl,
    isEndUrl,
    setHasFinishedAtLeastOnce,
    trackCustomEvent,
    onEndUrl,
  )

  const webViewRef = useRef<WebViewRef>(null)
  const onHandleBackPress = useCallback(() => {
    if (webViewRef.current && canGoBack.current) {
      webViewRef.current.goBack()

      return true
    }

    return false
  }, [])

  useOnAndroidBackPress(onHandleBackPress)
  useAlertBeforeNavigation(navigation, onHandleBackPress, isEndUrl)

  useEffect(() => {
    if (isEndUrl.current) {
      setTimeout(() => open(ReportProblemBottomsheetVariants.survey), 500)
    }
  }, [open])

  useEffect(() => {
    if (Platform.OS === 'android') {
      void requestPermission()
    }
  }, [requestPermission])

  const prefillDetailsCallback = useCallback(() => {
    webViewRef.current?.injectJavaScript(
      `
      function preFillInputIfFound(selector, value) {
        const input = document.querySelector(selector);
        if (input && value) {
          window.postMessage('found');
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          nativeInputValueSetter.call(input, value);
          input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
          input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
          window.postMessage('tel filled: ' + input.value);
          } else {
            window.postMessage('Selector not found');
        }
      }
      ${storedPhone ? `preFillInputIfFound('input[type="tel"]', ${JSON.stringify(storedPhone)});` : ''}
      ${storedEmail ? `preFillInputIfFound('input[type="email"]', ${JSON.stringify(storedEmail)});` : ''}
      true`,
    )
  }, [storedPhone, storedEmail])

  const reportProblemBottomsheetVariants: Record<
    ReportProblemBottomsheetVariants,
    FC
  > = useMemo(
    () => ({
      [ReportProblemBottomsheetVariants.survey]: Survey,
      [ReportProblemBottomsheetVariants.saveDetails]:
        SaveDetailsBottomSheetContent,
      [ReportProblemBottomsheetVariants.updateDetails]:
        UpdateDetailsBottomSheetContent,
      // eslint-disable-next-line react/no-unstable-nested-components
      [ReportProblemBottomsheetVariants.prefillDetails]: () => (
        <PrefillDetailsBottomSheetContent callback={prefillDetailsCallback} />
      ),
    }),
    [prefillDetailsCallback],
  )

  return (
    <FormProvider {...form}>
      <Screen
        bottomSheet={
          <BottomSheet
            testID="ReportProblemBottomSheet"
            variants={reportProblemBottomsheetVariants}
          />
        }
        hasStickyAlert
        scroll={false}
        testID="ReportProblemWebViewScreen">
        <WebView
          allowsBackForwardNavigationGestures
          injectedJavaScript={injectedJavaScript}
          onMessage={onMessage}
          onNavigationStateChange={onNavigationStateChange}
          ref={webViewRef}
          testID="ReportProblemWebView"
          url={reportProblemUrl}
        />
      </Screen>
    </FormProvider>
  )
}
