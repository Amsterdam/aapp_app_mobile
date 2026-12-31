import type {OxlintOverride} from 'oxlint'

export const eslintPluginTestOverrides = {
  files: ['eslint-plugin-amsterdam/*.test.ts'],
  rules: {
    'amsterdam/prefer-multiline-eslint-test-strings': 'warn',
  },
} satisfies OxlintOverride
