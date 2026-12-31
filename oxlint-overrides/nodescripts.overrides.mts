import type {OxlintOverride} from 'oxlint'

export const nodeScriptsOverrides = {
  files: ['nodescripts/**/*'],
  rules: {
    'eslint/no-console': 'off',
  },
} satisfies OxlintOverride
