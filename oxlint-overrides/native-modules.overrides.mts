import type {OxlintOverride} from 'oxlint'

export const nativeModulesOverrides = {
  files: [
    'react-native-block-screenshot/**/*',
    'react-native-salesforce-messaging-in-app/**/*',
  ],
  rules: {
    'import/no-default-export': 'off',
    'amsterdam/no-relative-file-import': 'off',
    'no-restricted-imports': 'off',
  },
} satisfies OxlintOverride
