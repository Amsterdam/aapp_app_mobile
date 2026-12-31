import type {ESTree} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'

const messages = {
  mixedAsyncStyles:
    'This {{currentStyle}} usage is mixed with {{otherStyles}} in the same block. Prefer a single async style per block.',
}

type AsyncStyle = 'async/await' | 'Promise constructor' | 'promise chaining'

const asyncStyleOrder: AsyncStyle[] = [
  'async/await',
  'Promise constructor',
  'promise chaining',
]

type AsyncUsage = {
  reportNode: ESTree.Node
  style: AsyncStyle
}

type TrackedScope = {
  usages: AsyncUsage[]
}

const promiseChainingMethods = new Set(['then', 'catch', 'finally'])

const isTransparentTypeScriptWrapper = (node: ESTree.Node) =>
  node.type === 'TSAsExpression' ||
  node.type === 'TSTypeAssertion' ||
  node.type === 'TSNonNullExpression'

const isDirectlyAwaited = (node: ESTree.Node) => {
  let currentNode = node
  let currentParent = node.parent

  while (
    currentParent != null &&
    isTransparentTypeScriptWrapper(currentParent)
  ) {
    currentNode = currentParent
    currentParent = currentParent.parent
  }

  return (
    currentParent?.type === 'AwaitExpression' &&
    currentParent.argument === currentNode
  )
}

const isTrackedBlockStatement = (node: ESTree.BlockStatement) =>
  node.parent?.type === 'FunctionDeclaration' ||
  node.parent?.type === 'FunctionExpression' ||
  node.parent?.type === 'ArrowFunctionExpression'

const formatStyles = (styles: AsyncStyle[]) => {
  if (styles.length === 1) {
    return styles[0]
  }

  if (styles.length === 2) {
    return `${styles[0]} and ${styles[1]}`
  }

  return `${styles.slice(0, -1).join(', ')}, and ${styles.at(-1)}`
}

const sortAsyncStyles = (styles: AsyncStyle[]) =>
  [...styles].sort(
    (leftStyle, rightStyle) =>
      asyncStyleOrder.indexOf(leftStyle) - asyncStyleOrder.indexOf(rightStyle),
  )

// oxlint-disable-next-line sonarjs/cognitive-complexity
const getAsyncUsage = (node: ESTree.Node): AsyncUsage | null => {
  if (node.type === 'AwaitExpression') {
    return {
      reportNode: node,
      style: 'async/await',
    }
  }

  if (node.type === 'ForOfStatement' && node.await === true) {
    return {
      reportNode: node,
      style: 'async/await',
    }
  }

  if (node.type === 'NewExpression') {
    const isPromiseConstructor =
      node.callee.type === 'Identifier' && node.callee.name === 'Promise'

    if (!isPromiseConstructor) {
      return null
    }

    if (isDirectlyAwaited(node)) {
      return null
    }

    return {
      reportNode: node.callee,
      style: 'Promise constructor',
    }
  }

  if (node.type === 'CallExpression') {
    if (node.callee.type !== 'MemberExpression') {
      return null
    }

    if (node.callee.computed) {
      return null
    }

    if (node.callee.property.type !== 'Identifier') {
      return null
    }

    if (!promiseChainingMethods.has(node.callee.property.name)) {
      return null
    }

    return {
      reportNode: node.callee.property,
      style: 'promise chaining',
    }
  }

  return null
}

export const rule = createRule({
  name: 'no-mixed-async-styles',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Warn when a block mixes async/await, Promise constructors, and promise chaining',
    },
    schema: [],
    messages,
    defaultOptions: [],
  },
  create: context => {
    const scopeStack: TrackedScope[] = []

    const reportMixedAsyncStyles = (usages: AsyncUsage[]) => {
      const styles = sortAsyncStyles([
        ...new Set(usages.map(({style}) => style)),
      ])

      if (styles.length < 2) {
        return
      }

      for (const usage of usages) {
        const otherStyles = styles.filter(style => style !== usage.style)

        context.report({
          node: usage.reportNode,
          messageId: 'mixedAsyncStyles',
          data: {
            currentStyle: usage.style,
            otherStyles: formatStyles(otherStyles),
          },
        })
      }
    }

    const enterTrackedScope = () => {
      scopeStack.push({usages: []})
    }

    const exitTrackedScope = () => {
      const trackedScope = scopeStack.pop()

      if (trackedScope === undefined) {
        return
      }

      reportMixedAsyncStyles(trackedScope.usages)
    }

    const trackAsyncUsage = (node: ESTree.Node) => {
      const trackedScope = scopeStack.at(-1)

      if (trackedScope === undefined) {
        return
      }

      const asyncUsage = getAsyncUsage(node)

      if (asyncUsage === null) {
        return
      }

      trackedScope.usages.push(asyncUsage)
    }

    return {
      Program: enterTrackedScope,
      'Program:exit': exitTrackedScope,
      BlockStatement: node => {
        if (isTrackedBlockStatement(node)) {
          enterTrackedScope()
        }
      },
      'BlockStatement:exit': node => {
        if (isTrackedBlockStatement(node)) {
          exitTrackedScope()
        }
      },
      ArrowFunctionExpression: node => {
        if (node.body.type !== 'BlockStatement') {
          enterTrackedScope()
        }
      },
      'ArrowFunctionExpression:exit': node => {
        if (node.body.type !== 'BlockStatement') {
          exitTrackedScope()
        }
      },
      AwaitExpression: trackAsyncUsage,
      CallExpression: trackAsyncUsage,
      ForOfStatement: trackAsyncUsage,
      NewExpression: trackAsyncUsage,
    }
  },
})
