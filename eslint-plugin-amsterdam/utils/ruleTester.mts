import {describe, it} from '@jest/globals'

// Load Oxlint's ESM-only tester with Node and connect its hooks to Jest.
const nodeModule = process.getBuiltinModule('node:module')

if (!nodeModule) {
  throw new Error('Node.js module support is unavailable')
}

const requireFromCurrentModule = nodeModule.createRequire(__filename)
const {RuleTester} = requireFromCurrentModule(
  'oxlint/plugins-dev',
) as typeof import('oxlint/plugins-dev')

RuleTester.describe = describe
RuleTester.it = it

export const ruleTester = new RuleTester({
  languageOptions: {
    sourceType: 'module',
    parserOptions: {
      lang: 'tsx',
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
})
