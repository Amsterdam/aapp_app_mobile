import type {FieldValues, RegisterOptions} from 'react-hook-form'
import type {InputModeOptions, KeyboardTypeOptions} from 'react-native'
import {FieldType} from '@/components/ui/forms/input/types'
import {validationPatterns} from '@/utils/validate'

const PINCODE_MESSAGE = 'Uw pincode mag alleen uit 4 cijfers bestaan.'
const TEL_MESSAGE = 'Dit is geen geldig telefoonnummer.'

export const fieldTypeRules = {
  [FieldType.email]: {
    pattern: {
      value: validationPatterns.email,
      message: 'Dit is geen geldig e-mailadres.',
    },
  },
  [FieldType.numeric]: {
    pattern: {
      value: validationPatterns.numeric,
      message: 'Alleen cijfers zijn toegestaan.',
    },
  },
  [FieldType.tel]: {
    maxLength: {
      value: 16,
      message: TEL_MESSAGE,
    },
    minLength: {
      value: 10,
      message: TEL_MESSAGE,
    },
    pattern: {
      value: validationPatterns.tel,
      message: TEL_MESSAGE,
    },
  },
  [FieldType.text]: {},
  [FieldType.password]: {},
  [FieldType.url]: {
    pattern: {
      value: validationPatterns.url,
      message: 'Dit is geen geldig webadres.',
    },
  },
  [FieldType.pin]: {
    minLength: {
      value: 4,
      message: PINCODE_MESSAGE,
    },
    maxLength: {
      value: 4,
      message: PINCODE_MESSAGE,
    },
    pattern: {
      value: validationPatterns.numeric,
      message: PINCODE_MESSAGE,
    },
  },
} as const satisfies Record<
  FieldType,
  Omit<
    RegisterOptions<FieldValues, string>,
    'disabled' | 'valueAsNumber' | 'valueAsDate' | 'setValueAs'
  >
>

export const fieldTypeToInputMode = {
  [FieldType.email]: 'email',
  [FieldType.numeric]: 'numeric',
  [FieldType.pin]: 'numeric',
  [FieldType.tel]: 'tel',
  [FieldType.text]: 'text',
  [FieldType.url]: 'url',
  [FieldType.password]: 'text',
} as const satisfies Record<FieldType, InputModeOptions>

export const fieldTypeToKeyboardType = {
  [FieldType.email]: 'email-address',
  [FieldType.numeric]: 'numeric',
  [FieldType.pin]: 'numeric',
  [FieldType.tel]: 'phone-pad',
  [FieldType.text]: 'default',
  [FieldType.url]: 'url',
  [FieldType.password]: 'visible-password',
} as const satisfies Record<FieldType, KeyboardTypeOptions>

export const numericFieldTypes = [FieldType.numeric, FieldType.pin]

export const getTextTransform = (fieldType: FieldType) => {
  if (numericFieldTypes.includes(fieldType)) {
    return (value: string) => value.replace(/\D/g, '')
  }

  if (fieldType === FieldType.tel) {
    return (value: string) => value.replace(/[^0-9+\-()\s]/g, '')
  }

  return undefined
}
