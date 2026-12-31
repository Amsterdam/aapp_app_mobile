import type {OxlintOverride} from 'oxlint'

export const salesforceMessagingOverrides = {
  files: ['react-native-salesforce-messaging-in-app/**/*'],
  rules: {
    'react/only-export-components': 'off',
  },
} satisfies OxlintOverride
