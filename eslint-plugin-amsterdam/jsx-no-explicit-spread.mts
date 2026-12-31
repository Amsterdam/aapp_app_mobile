import type {ESTree} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'
import type {ObjectLiteralElementLike} from './utils/oxlintAstTypes.mts'

const messages = {
  noSpreading: 'Explicit spreading is forbidden',
}

type SpreadableProperty = ESTree.ObjectProperty & {
  computed: false
  key: Extract<ESTree.PropertyKey, {type: 'Identifier'}>
  value: Extract<ESTree.Expression, {type: 'Identifier'}>
}

const isSpreadableProperty = (
  property: ObjectLiteralElementLike,
): property is SpreadableProperty =>
  property.type === 'Property' &&
  property.computed === false &&
  property.key.type === 'Identifier' &&
  property.value.type === 'Identifier'

export const rule = createRule({
  name: 'jsx-no-explicit-spread',
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow JSX explicit spreading',
    },
    messages,
    fixable: 'code',
    schema: [],
    defaultOptions: [],
  },
  create: context => ({
    JSXSpreadAttribute: node => {
      if (node.argument.type !== 'ObjectExpression') {
        return
      }

      if (!node.argument.properties.every(isSpreadableProperty)) {
        return
      }

      const replacement = node.argument.properties
        .map(property => `${property.key.name}={${property.value.name}}`)
        .join(' ')

      context.report({
        node,
        messageId: 'noSpreading',
        fix: fixer => fixer.replaceText(node, replacement),
      })
    },
  }),
})
