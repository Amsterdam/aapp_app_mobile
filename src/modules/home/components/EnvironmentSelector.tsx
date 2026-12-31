import {pascalCase} from 'pascal-case'
import RNRestart from 'react-native-restart-newarch'
import {destroyStorageAndAuthorization} from 'react-native-salesforce-messaging-in-app/src'
import {Button} from '@/components/ui/buttons/Button'
import {Box} from '@/components/ui/containers/Box'
import {TextInput} from '@/components/ui/forms/input/TextInput'
import {Column} from '@/components/ui/layout/Column'
import {Environment, editableApiSlug} from '@/environment'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {useSelector} from '@/hooks/redux/useSelector'
import {useStore} from '@/hooks/redux/useStore'
import {useModules} from '@/hooks/useModules'
import {setShouldShowOnboarding} from '@/modules/onboarding/exports/state'
import {devError, devLog, isDevApp} from '@/processes/development'
import {persistor} from '@/store/persistor'
import {
  selectEnvironment,
  setCustomEnvironment,
  setEnvironment,
} from '@/store/slices/environment'
import {removeAllSecureItems} from '@/utils/secureStorage'

type CustomApiTextInputProps = {
  label: string
  onChangeText: (event: string) => void
  value: string
}

const CustomApiTextInput = ({
  label,
  onChangeText,
  value,
}: CustomApiTextInputProps) => (
  <TextInput
    accessibilityLabel={`${label} api url`}
    autoCapitalize="none"
    autoCorrect={false}
    keyboardType="url"
    label={label}
    onChangeText={onChangeText}
    selectTextOnFocus={false}
    value={value}
  />
)

export const EnvironmentSelector = () => {
  const {enabledModules} = useModules()
  const dispatch = useDispatch()
  const {environment, custom} = useSelector(selectEnvironment)
  const store = useStore()

  if (!isDevApp) {
    return null
  }

  return (
    <Box>
      <Column gutter="xl">
        <Column gutter="md">
          {Object.values(Environment).map(env => (
            <Button
              key={env}
              label={env}
              onPress={async () => {
                const state = store.getState()

                await Promise.all(
                  enabledModules?.map(async module => {
                    if (!module.logout) {
                      return
                    }

                    try {
                      await module.logout(dispatch, state)
                    } catch (error) {
                      devError(
                        error,
                        `Environment switch logout failed for module ${module.slug}`,
                      )
                    }
                  }) ?? [],
                )
                await destroyStorageAndAuthorization()
                dispatch(
                  setEnvironment(
                    env === Environment.development
                      ? Environment.acceptance
                      : Environment.development,
                  ),
                )
                dispatch(setCustomEnvironment({}))
                dispatch(setShouldShowOnboarding(true))
                await persistor.flush()
                await persistor.purge()
                dispatch(setEnvironment(env))
                dispatch(setCustomEnvironment(custom))
                dispatch(setShouldShowOnboarding(false))

                try {
                  devLog(await removeAllSecureItems())
                } catch (error) {
                  devError(error)
                }

                await persistor.flush()
                RNRestart.Restart()
              }}
              testID={`HomeEnvironmentSelector${pascalCase(env)}Button`}
              variant={environment === env ? 'secondary' : 'primary'}
            />
          ))}
          {environment === Environment.custom && (
            <Column gutter="sm">
              {Object.entries(editableApiSlug).map(([key, value]) => (
                <CustomApiTextInput
                  key={key}
                  label={value}
                  onChangeText={(text: string) =>
                    dispatch(
                      setCustomEnvironment({
                        [value]: text,
                      }),
                    )
                  }
                  value={custom[value]}
                />
              ))}
            </Column>
          )}
        </Column>
      </Column>
    </Box>
  )
}
