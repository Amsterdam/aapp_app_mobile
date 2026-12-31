/*
 * Adapted from ESLint's padding-line-between-statements rule.
 *
 * Copyright OpenJS Foundation and other contributors, <www.openjsf.org>
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

import type {ESTree, SourceCode} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'

const statementTypes = [
  '*',
  'block-like',
  'cjs-export',
  'cjs-import',
  'directive',
  'expression',
  'iife',
  'multiline-block-like',
  'multiline-expression',
  'multiline-const',
  'multiline-let',
  'multiline-var',
  'singleline-const',
  'singleline-let',
  'singleline-var',
  'block',
  'empty',
  'function',
  'break',
  'case',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'do',
  'export',
  'for',
  'if',
  'import',
  'let',
  'return',
  'switch',
  'throw',
  'try',
  'var',
  'while',
  'with',
] as const

type StatementType = (typeof statementTypes)[number]
type PaddingConfiguration = {
  blankLine: 'any' | 'never' | 'always'
  next: StatementType | StatementType[]
  prev: StatementType | StatementType[]
}
type PaddingToken = NonNullable<
  ReturnType<SourceCode['getTokenOrCommentAfter']>
>
type PaddingSequence = [PaddingToken, PaddingToken]

const statementTypeSchema = {
  anyOf: [
    {enum: [...statementTypes]},
    {
      type: 'array' as const,
      items: {enum: [...statementTypes]},
      minItems: 1,
      uniqueItems: true,
    },
  ],
}

const commonJsExport = /^(?:module\s*\.\s*)?exports(?:\s*\.|\s*\[|$)/u
const commonJsImport = /^require\(/u

const isDirective = (node: ESTree.Node) =>
  node.type === 'ExpressionStatement' &&
  'directive' in node &&
  typeof node.directive === 'string'

const skipChainExpression = (node: ESTree.Expression) =>
  node.type === 'ChainExpression' ? node.expression : node

const isImmediatelyInvokedFunction = (node: ESTree.Node) => {
  if (node.type !== 'ExpressionStatement') {
    return false
  }

  let expression = skipChainExpression(node.expression)

  if (expression.type === 'UnaryExpression') {
    expression = skipChainExpression(expression.argument)
  }

  return (
    expression.type === 'CallExpression' &&
    (expression.callee.type === 'FunctionExpression' ||
      expression.callee.type === 'ArrowFunctionExpression')
  )
}

export const rule = createRule({
  name: 'padding-line-between-statements',
  meta: {
    type: 'layout',
    docs: {
      description: 'Require or disallow blank lines between statements',
    },
    fixable: 'whitespace',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          blankLine: {enum: ['any', 'never', 'always']},
          prev: statementTypeSchema,
          next: statementTypeSchema,
        },
        additionalProperties: false,
        required: ['blankLine', 'prev', 'next'],
      },
    },
    messages: {
      unexpectedBlankLine: 'Unexpected blank line before this statement.',
      expectedBlankLine: 'Expected blank line before this statement.',
    },
  },
  create: context => {
    const {sourceCode} = context
    const configurations = context.options as PaddingConfiguration[]

    const getActualLastToken = (node: ESTree.Node): PaddingToken => {
      const lastToken = sourceCode.getLastToken(node)

      if (!lastToken) {
        throw new Error('Unable to find the last token of a statement')
      }

      const previousToken = sourceCode.getTokenBefore(lastToken)
      const nextToken = sourceCode.getTokenAfter(lastToken)

      return previousToken &&
        nextToken &&
        previousToken.range[0] >= node.range[0] &&
        lastToken.value === ';' &&
        lastToken.loc.start.line !== previousToken.loc.end.line &&
        lastToken.loc.end.line === nextToken.loc.start.line
        ? previousToken
        : lastToken
    }

    const isBlockLikeStatement = (node: ESTree.Node) => {
      if (
        (node.type === 'DoWhileStatement' &&
          node.body.type === 'BlockStatement') ||
        isImmediatelyInvokedFunction(node)
      ) {
        return true
      }

      const lastToken = sourceCode.getLastToken(node, {
        filter: token => token.value !== ';',
      })
      const belongingNode =
        lastToken?.value === '}'
          ? sourceCode.getNodeByRangeIndex(lastToken.range[0])
          : null

      return (
        belongingNode?.type === 'BlockStatement' ||
        belongingNode?.type === 'SwitchStatement'
      )
    }

    const matchesStatementType = (
      node: ESTree.Node,
      statementType: StatementType,
    ): boolean => {
      const multiline = node.loc.start.line !== node.loc.end.line

      switch (statementType) {
        case '*':
          return true
        case 'block-like':
          return isBlockLikeStatement(node)
        case 'multiline-block-like':
          return multiline && isBlockLikeStatement(node)
        case 'cjs-export':
          return (
            node.type === 'ExpressionStatement' &&
            node.expression.type === 'AssignmentExpression' &&
            commonJsExport.test(sourceCode.getText(node.expression.left))
          )
        case 'cjs-import':
          return (
            node.type === 'VariableDeclaration' &&
            node.declarations[0]?.init != null &&
            commonJsImport.test(sourceCode.getText(node.declarations[0].init))
          )
        case 'directive':
          return isDirective(node)
        case 'expression':
          return node.type === 'ExpressionStatement' && !isDirective(node)
        case 'multiline-expression':
          return (
            multiline &&
            node.type === 'ExpressionStatement' &&
            !isDirective(node)
          )
        case 'iife':
          return isImmediatelyInvokedFunction(node)
        case 'block':
          return node.type === 'BlockStatement'
        case 'empty':
          return node.type === 'EmptyStatement'
        case 'function':
          return node.type === 'FunctionDeclaration'
        case 'multiline-const':
        case 'multiline-let':
        case 'multiline-var':
          return (
            multiline &&
            sourceCode.getFirstToken(node)?.value === statementType.slice(10)
          )
        case 'singleline-const':
        case 'singleline-let':
        case 'singleline-var':
          return (
            !multiline &&
            sourceCode.getFirstToken(node)?.value === statementType.slice(11)
          )
        default:
          return sourceCode.getFirstToken(node)?.value === statementType
      }
    }

    const matchesStatement = (
      node: ESTree.Node,
      selection: StatementType | StatementType[],
    ) => {
      let statement = node

      while (statement.type === 'LabeledStatement') {
        statement = statement.body
      }

      return Array.isArray(selection)
        ? selection.some(statementType =>
            matchesStatementType(statement, statementType),
          )
        : matchesStatementType(statement, selection)
    }

    const getPaddingSequences = (
      previousNode: ESTree.Node,
      nextNode: ESTree.Node,
    ): PaddingSequence[] => {
      const sequences: PaddingSequence[] = []
      let previousToken = getActualLastToken(previousNode)

      if (nextNode.loc.start.line - previousToken.loc.end.line < 2) {
        return sequences
      }

      do {
        const nextToken = sourceCode.getTokenAfter(previousToken, {
          includeComments: true,
        })

        if (!nextToken) {
          throw new Error('Unable to find the next token between statements')
        }

        if (nextToken.loc.start.line - previousToken.loc.end.line >= 2) {
          sequences.push([previousToken, nextToken])
        }

        previousToken = nextToken
      } while (previousToken.range[0] < nextNode.range[0])

      return sequences
    }

    const verifyPair = (previousNode: ESTree.Node, nextNode: ESTree.Node) => {
      let configuration: PaddingConfiguration | undefined

      for (
        let configurationIndex = configurations.length - 1;
        configurationIndex >= 0;
        configurationIndex--
      ) {
        const candidate = configurations[configurationIndex]

        if (
          matchesStatement(previousNode, candidate.prev) &&
          matchesStatement(nextNode, candidate.next)
        ) {
          configuration = candidate

          break
        }
      }

      if (!configuration || configuration.blankLine === 'any') {
        return
      }

      const sequences = getPaddingSequences(previousNode, nextNode)

      if (configuration.blankLine === 'never' && sequences.length > 0) {
        context.report({
          node: nextNode,
          messageId: 'unexpectedBlankLine',
          fix: fixer => {
            if (sequences.length > 1) {
              return null
            }

            const [previousToken, nextToken] = sequences[0]
            const range: [number, number] = [
              previousToken.range[1],
              nextToken.range[0],
            ]
            const text = sourceCode.text.slice(...range)
            const lines = text.split(/[\n\r\u2028\u2029]/u)
            const replacement =
              lines[0] + text[lines[0].length] + lines[lines.length - 1]

            return fixer.replaceTextRange(range, replacement)
          },
        })
      } else if (
        configuration.blankLine === 'always' &&
        sequences.length === 0
      ) {
        context.report({
          node: nextNode,
          messageId: 'expectedBlankLine',
          fix: fixer => {
            let previousToken = getActualLastToken(previousNode)
            const nextToken =
              sourceCode.getFirstTokenBetween(previousToken, nextNode, {
                includeComments: true,
                filter: token => {
                  if (previousToken.loc.end.line === token.loc.start.line) {
                    previousToken = token

                    return false
                  }

                  return true
                },
              }) ?? nextNode
            const padding =
              previousToken.loc.end.line === nextToken.loc.start.line
                ? '\n\n'
                : '\n'

            return fixer.insertTextAfter(previousToken, padding)
          },
        })
      }
    }

    const verifyStatements = (statements: ESTree.Node[]) => {
      for (
        let statementIndex = 1;
        statementIndex < statements.length;
        statementIndex++
      ) {
        verifyPair(statements[statementIndex - 1], statements[statementIndex])
      }
    }

    return {
      Program: (node: ESTree.Program) => verifyStatements(node.body),
      BlockStatement: (node: ESTree.BlockStatement) =>
        verifyStatements(node.body),
      StaticBlock: (node: ESTree.StaticBlock) => verifyStatements(node.body),
      SwitchStatement: (node: ESTree.SwitchStatement) =>
        verifyStatements(node.cases),
      SwitchCase: (node: ESTree.SwitchCase) =>
        verifyStatements(node.consequent),
    }
  },
})
