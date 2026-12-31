import type {OxlintOverride} from 'oxlint'

export const storybookStoriesOverrides = {
  files: ['*.stories.tsx'],
  rules: {
    'storybook/await-interactions': 'warn',
    'storybook/context-in-play-function': 'error',
    'storybook/csf-component': 'error',
    'storybook/default-exports': 'warn',
    'storybook/hierarchy-separator': 'warn',
    'storybook/meta-inline-properties': 'error',
    'storybook/meta-satisfies-type': 'warn',
    'storybook/no-redundant-story-name': 'warn',
    'storybook/no-renderer-packages': 'error',
    'storybook/no-stories-of': 'error',
    'storybook/no-title-property-in-meta': 'warn',
    'storybook/no-uninstalled-addons': 'error',
    'storybook/prefer-pascal-case': 'warn',
    'storybook/story-exports': 'error',
    'storybook/use-storybook-expect': 'warn',
    'storybook/use-storybook-testing-library': 'warn',
    'react-hooks/rules-of-hooks': 'off',
  },
} satisfies OxlintOverride
