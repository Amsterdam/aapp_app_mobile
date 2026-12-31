import type {OxlintOverride} from 'oxlint'

export const typescriptOverrides = {
  files: ['**/*.ts', '**/*.tsx', '**/*.mts'],
  rules: {
    'typescript/no-unsafe-assignment': 'error',
    'typescript/restrict-template-expressions': 'error',
    'typescript/ban-ts-comment': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-require-imports': 'error',
    'typescript/no-unnecessary-type-assertion': 'error',
    'typescript/no-unnecessary-type-constraint': 'error',
    'typescript/no-unsafe-argument': 'error',
    'typescript/no-unsafe-call': 'error',
    'typescript/no-unsafe-enum-comparison': 'error',
    'typescript/no-unsafe-function-type': 'error',
    'typescript/no-unsafe-member-access': 'error',
    'typescript/no-unsafe-return': 'error',
    'typescript/require-await': 'error',
    'typescript/restrict-plus-operands': 'error',
    'no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        destructuredArrayIgnorePattern: '^_',
      },
    ],
    'typescript-sort-keys/interface': 'error',
  },
} satisfies OxlintOverride
