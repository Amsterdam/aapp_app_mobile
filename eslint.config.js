const jsonPlugin = require('@eslint/json').default
const e18ePlugin = require('@e18e/eslint-plugin').default

module.exports = [
  {
    ignores: [
      '**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
      '**/android/**',
      '**/patches/**',
      '**/pipelines/**',
      '**/storybook-static/**',
      '**/coverage/**',
      '**/ios/**',
      '**/.jest/**',
      '**/.expo/**',
      '**/package-lock.json',
    ],
  },
  {
    files: ['**/*.json'],
    language: 'json/jsonc',
    plugins: {
      json: jsonPlugin,
    },
    rules: jsonPlugin.configs.recommended.rules,
  },
  {
    files: ['package.json'],
    plugins: {
      e18e: e18ePlugin,
    },
    rules: {
      'e18e/ban-dependencies': 'warn',
    },
  },
]
