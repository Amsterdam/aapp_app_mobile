import type {ESTree} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'
import type {Literal, Property} from './utils/oxlintAstTypes.mts'

const messages = {
  preferMultilineEslintTestString:
    'Write multiline ESLint test fixture strings as multiline template literals instead of using newline escape sequences.',
}

const hasStringKey = (property: Property, keyName: string) => {
  if (!property.computed) {
    if (property.key.type === 'Identifier') {
      return property.key.name === keyName
    }

    if (property.key.type === 'Literal') {
      return property.key.value === keyName
    }
  }

  return false
}

const isFixtureProperty = (property: Property) =>
  hasStringKey(property, 'code') || hasStringKey(property, 'output')

const isRuleTesterRunCallee = (callee: ESTree.Expression) => {
  if (callee.type !== 'MemberExpression') {
    return false
  }

  if (callee.computed) {
    return false
  }

  if (callee.object.type !== 'Identifier') {
    return false
  }

  return (
    callee.object.name === 'ruleTester' &&
    callee.property.type === 'Identifier' &&
    callee.property.name === 'run'
  )
}

const isSupportedFixtureValue = (
  node: ESTree.Node,
): node is Literal | ESTree.TemplateLiteral =>
  node.type === 'Literal' || node.type === 'TemplateLiteral'

const isRuleTesterRunCall = (node: ESTree.Node | undefined): boolean => {
  let currentNode: ESTree.Node | null | undefined = node

  while (currentNode) {
    if (
      currentNode.type === 'CallExpression' &&
      isRuleTesterRunCallee(currentNode.callee)
    ) {
      return true
    }

    currentNode = currentNode.parent
  }

  return false
}

const escapeTemplateLiteralText = (text: string) =>
  text.replaceAll('\\', '\\\\').replaceAll('`', '\\`').replaceAll('${', '\\${')

const usesEscapedNewline = (
  node: Literal | ESTree.TemplateLiteral,
  sourceCode: Readonly<{getText(node: ESTree.Node): string}>,
) => {
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return (
      node.value.includes('\n') &&
      sourceCode.getText(node).includes(String.raw`\n`)
    )
  }

  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
    const quasi = node.quasis[0]

    return (
      quasi.value.cooked?.includes('\n') === true &&
      quasi.value.raw.includes(String.raw`\n`)
    )
  }

  return false
}

const buildTemplateLiteral = (text: string) =>
  `\`${escapeTemplateLiteralText(text)}\``

export const rule = createRule({
  name: 'prefer-multiline-eslint-test-strings',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Prefer multiline template literals for multiline RuleTester code and output fixtures',
    },
    fixable: 'code',
    schema: [],
    messages,
    defaultOptions: [],
  },
  create: context => ({
    Property: node => {
      if (!isFixtureProperty(node) || !isRuleTesterRunCall(node.parent)) {
        return
      }

      if (!isSupportedFixtureValue(node.value)) {
        return
      }

      if (!usesEscapedNewline(node.value, context.sourceCode)) {
        return
      }

      const multilineText =
        node.value.type === 'Literal'
          ? node.value.value
          : node.value.quasis[0].value.cooked

      if (typeof multilineText !== 'string') {
        return
      }

      context.report({
        node: node.value,
        messageId: 'preferMultilineEslintTestString',
        fix: fixer =>
          fixer.replaceText(node.value, buildTemplateLiteral(multilineText)),
      })
    },
  }),
})
