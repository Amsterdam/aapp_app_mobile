import type {OxlintOverride} from 'oxlint'

export const storybookOverrides = {
  files: ['.storybook/**/*', '*.stories.tsx'],
  rules: {
    'import/no-default-export': 'off',
    'no-restricted-imports': 'off',
    'sonarjs/no-identical-functions': 'off',
    'amsterdam/no-relative-file-import': 'off',
    'react/only-export-components': 'off',
    'no-empty-function': 'off',
  },
} satisfies OxlintOverride
