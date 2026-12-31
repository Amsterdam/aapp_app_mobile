import type {ESTree} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'
import type {Identifier} from './utils/oxlintAstTypes.mts'

const messages = {
  conditionErrorFalsey:
    'Potentially falsey value in logical AND expression. Please use boolean cast (!!).',
}

export const rule = createRule({
  name: 'jsx-strict-logical-expression',
  meta: {
    type: 'problem',
    docs: {
      description: 'Forbid non-boolean falsey values in inline expressions',
    },
    fixable: 'code',
    messages,
    schema: [],
    defaultOptions: [],
  },

  create: context => {
    const reportIdentifier = (node: Identifier, fixNode: ESTree.Expression) => {
      context.report({
        node,
        messageId: 'conditionErrorFalsey',
        fix: fixer => fixer.insertTextBefore(fixNode, '!!'),
      })
    }

    const checkLogicalExpression = (
      expressionNode: ESTree.LogicalExpression,
      checkRightNode: boolean,
    ) => {
      let leftNode = expressionNode.left

      if (
        leftNode.type === 'MemberExpression' &&
        leftNode.property.type !== 'PrivateIdentifier'
      ) {
        leftNode = leftNode.property
      }

      if (leftNode.type === 'LogicalExpression') {
        checkLogicalExpression(leftNode, true)

        return
      }

      if (leftNode.type === 'Identifier') {
        reportIdentifier(leftNode, expressionNode.left)
      }

      if (checkRightNode) {
        let rightNode = expressionNode.right

        if (
          rightNode.type === 'MemberExpression' &&
          rightNode.property.type !== 'PrivateIdentifier'
        ) {
          rightNode = rightNode.property
        }

        if (rightNode.type === 'Identifier') {
          reportIdentifier(rightNode, expressionNode.right)
        }
      }
    }

    const checkJSXExpression = (node: ESTree.JSXExpressionContainer) => {
      if (
        node.expression.type === 'LogicalExpression' &&
        node.expression.operator === '&&'
      ) {
        checkLogicalExpression(node.expression, false)
      }
    }

    return {
      JSXExpressionContainer: checkJSXExpression,
    }
  },
})
