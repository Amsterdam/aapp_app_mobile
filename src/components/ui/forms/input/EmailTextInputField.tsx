import type {ComponentProps} from 'react'
import type {RegisterOptions} from 'react-hook-form'
import {TextInputField} from '@/components/ui/forms/input/TextInputField'
import {FieldType} from '@/components/ui/forms/input/types'

type Props<TName extends string> = Pick<
  ComponentProps<typeof TextInputField>,
  | 'label'
  | 'returnKeyType'
  | 'testID'
  | 'required'
  | 'disabled'
  | 'onSubmitEditing'
  | 'inputInstructions'
  | 'hasClearButton'
  | 'defaultValue'
> & {
  name: TName
  rules?: {validate: RegisterOptions['validate']}
}

export const EmailTextInputField = <TName extends string>({
  testID,
  disabled,
  label = 'E-mailadres',
  returnKeyType = 'next',
  ...props
}: Props<TName>) => (
  <TextInputField
    autoCapitalize="none"
    autoComplete="email"
    autoCorrect={false}
    disabled={disabled}
    fieldType={FieldType.email}
    importantForAutofill="yes"
    label={label}
    returnKeyType={returnKeyType}
    testID={testID}
    textContentType="username"
    {...props}
  />
)
