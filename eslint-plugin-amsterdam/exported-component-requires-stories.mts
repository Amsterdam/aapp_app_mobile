import fileSystem from 'node:fs'
import path from 'node:path'
import type {ESTree} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'

const messages = {
  missingStoriesFile:
    'Add a stories file for component "{{name}}" in "{{storyFile}}".',
}

const isPascalCaseComponentName = (name: string): boolean => /^[A-Z]/.test(name)

const hasJSXInExpression = (node: ESTree.Node | null): boolean => {
  if (!node) {
    return false
  }

  switch (node.type) {
    case 'JSXElement':
    case 'JSXFragment':
      return true
    case 'ConditionalExpression':
      return (
        hasJSXInExpression(node.consequent) ||
        hasJSXInExpression(node.alternate)
      )
    case 'LogicalExpression':
      return hasJSXInExpression(node.left) || hasJSXInExpression(node.right)
    case 'SequenceExpression':
      return node.expressions.some(hasJSXInExpression)
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSTypeAssertion':
    case 'TSNonNullExpression':
      return hasJSXInExpression(node.expression)
    default:
      return false
  }
}

const hasJSXInReturnedStatement = (node: ESTree.Statement): boolean => {
  switch (node.type) {
    case 'ReturnStatement':
      return hasJSXInExpression(node.argument)
    case 'BlockStatement':
      return node.body.some(hasJSXInReturnedStatement)
    case 'IfStatement':
      return (
        hasJSXInReturnedStatement(node.consequent) ||
        (node.alternate !== null && hasJSXInReturnedStatement(node.alternate))
      )
    case 'SwitchStatement':
      return node.cases.some(switchCase =>
        switchCase.consequent.some(hasJSXInReturnedStatement),
      )
    case 'TryStatement':
      return (
        hasJSXInReturnedStatement(node.block) ||
        (node.handler !== null &&
          hasJSXInReturnedStatement(node.handler.body)) ||
        (node.finalizer !== null && hasJSXInReturnedStatement(node.finalizer))
      )
    case 'DoWhileStatement':
    case 'ForInStatement':
    case 'ForOfStatement':
    case 'ForStatement':
    case 'WhileStatement':
      return hasJSXInReturnedStatement(node.body)
    case 'LabeledStatement':
      return hasJSXInReturnedStatement(node.body)
    default:
      return false
  }
}

const functionReturnsJSX = (
  functionExpression: ESTree.ArrowFunctionExpression | ESTree.Function,
): boolean => {
  if (!functionExpression.body) {
    return false
  }

  return functionExpression.body.type === 'BlockStatement'
    ? functionExpression.body.body.some(hasJSXInReturnedStatement)
    : hasJSXInExpression(functionExpression.body)
}

const isMemoCall = (callExpression: ESTree.CallExpression): boolean => {
  const {callee} = callExpression

  return (
    (callee.type === 'Identifier' && callee.name === 'memo') ||
    (callee.type === 'MemberExpression' &&
      !callee.computed &&
      callee.object.type === 'Identifier' &&
      callee.object.name === 'React' &&
      callee.property.type === 'Identifier' &&
      callee.property.name === 'memo')
  )
}

const componentReturnsJSX = (node: ESTree.Node | null | undefined): boolean => {
  if (
    node?.type === 'ArrowFunctionExpression' ||
    node?.type === 'FunctionExpression'
  ) {
    return functionReturnsJSX(node)
  }

  return (
    node?.type === 'CallExpression' &&
    isMemoCall(node) &&
    componentReturnsJSX(node.arguments[0])
  )
}

export const rule = createRule({
  name: 'exported-component-requires-stories',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require a stories file for exported components that return JSX.',
    },
    schema: [],
    messages,
    defaultOptions: [],
  },
  create: context => {
    const filename = context.physicalFilename ?? context.filename

    if (!filename.endsWith('.tsx') || filename.endsWith('.stories.tsx')) {
      return {}
    }

    const storyFilePath = path.join(
      path.dirname(filename),
      `${path.basename(filename, '.tsx')}.stories.tsx`,
    )

    if (fileSystem.existsSync(storyFilePath)) {
      return {}
    }

    return {
      ExportNamedDeclaration: node => {
        if (node.declaration?.type !== 'VariableDeclaration') {
          return
        }

        for (const variableDeclarator of node.declaration.declarations) {
          if (
            variableDeclarator.id.type !== 'Identifier' ||
            !isPascalCaseComponentName(variableDeclarator.id.name) ||
            !componentReturnsJSX(variableDeclarator.init)
          ) {
            continue
          }

          context.report({
            node: variableDeclarator.id,
            messageId: 'missingStoriesFile',
            data: {
              name: variableDeclarator.id.name,
              storyFile: path.basename(storyFilePath),
            },
          })
        }
      },
    }
  },
})
