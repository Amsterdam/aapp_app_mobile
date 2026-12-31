import type {OxlintOverride} from 'oxlint'

export const providersOverrides = {
  files: ['**/*.provider.tsx'],
  rules: {
    'amsterdam/exported-component-requires-stories': 'off',
  },
} satisfies OxlintOverride
