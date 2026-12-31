import type {OxlintOverride} from 'oxlint'

export const testsOverrides = {
  files: ['*.test.ts', '*.test.tsx', '*.test.mts', '*.test.mtsx'],
  rules: {
    'no-restricted-imports': 'off',
    'typescript/ban-ts-comment': 'off',
    'sonarjs/no-duplicate-string': 'off',
    'typescript/no-magic-numbers': 'off',
    'sonarjs/no-undefined-argument': 'off',
  },
} satisfies OxlintOverride
