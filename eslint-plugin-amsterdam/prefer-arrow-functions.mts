/*
 * Adapted from eslint-plugin-prefer-arrow-functions 3.3.2.
 *
 * MIT License
 *
 * Copyright (c) 2018 Triston Jones
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import type {ESTree} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'

type FunctionNode = ESTree.Function | ESTree.ArrowFunctionExpression

type Options = {
  allowNamedFunctions?: boolean
  classPropertiesAllowed?: boolean
  disallowPrototype?: boolean
  returnStyle?: 'explicit' | 'implicit' | 'unchanged'
  singleReturnOnly?: boolean
}

const getSingleReturn = (node: FunctionNode) =>
  node.body?.type === 'BlockStatement' &&
  node.body.body.length === 1 &&
  node.body.body[0].type === 'ReturnStatement'
    ? node.body.body[0]
    : undefined

const isPrototypeMember = (node: ESTree.Node) =>
  node.type === 'MemberExpression' &&
  node.property.type === 'Identifier' &&
  node.property.name === 'prototype'

const isOverloadedFunction = (node: FunctionNode) => {
  if (node.type === 'ArrowFunctionExpression') {
    return false
  }

  const declaration =
    node.parent.type === 'ExportNamedDeclaration' ? node.parent : node
  const parent = declaration.parent

  if (
    parent.type !== 'Program' &&
    parent.type !== 'BlockStatement' &&
    parent.type !== 'TSModuleBlock'
  ) {
    return false
  }

  const previousDeclaration = parent.body[parent.body.indexOf(declaration) - 1]

  return (
    previousDeclaration?.type === 'TSDeclareFunction' ||
    (previousDeclaration?.type === 'ExportNamedDeclaration' &&
      previousDeclaration.declaration?.type === 'TSDeclareFunction')
  )
}

export const rule = createRule({
  name: 'prefer-arrow-functions',
  meta: {
    type: 'suggestion',
    docs: {description: 'Prefer arrow functions when conversion is safe'},
    fixable: 'code',
    schema: [
      {
        type: 'object',
        additionalProperties: false,
        properties: {
          allowNamedFunctions: {type: 'boolean'},
          classPropertiesAllowed: {type: 'boolean'},
          disallowPrototype: {type: 'boolean'},
          returnStyle: {
            type: 'string',
            enum: ['explicit', 'implicit', 'unchanged'],
            default: 'unchanged',
          },
          singleReturnOnly: {type: 'boolean'},
        },
      },
    ],
    messages: {
      preferArrow: 'Prefer using arrow functions over plain functions',
      preferSingleReturn:
        'Prefer using arrow functions when the function contains only a return',
      preferExplicit:
        'Prefer using explicit returns when the arrow function contain only a return',
      preferImplicit:
        'Prefer using implicit returns when the arrow function contain only a return',
    },
  },
  create: context => {
    const [options = {}] = context.options as [Options?]
    const {
      allowNamedFunctions = false,
      classPropertiesAllowed = false,
      disallowPrototype = false,
      returnStyle = 'unchanged',
      singleReturnOnly = false,
    } = options
    const {sourceCode} = context
    const getAncestors = (node: ESTree.Node) =>
      sourceCode.getAncestors(node) as ESTree.Node[]

    const isWithinClassBody = (node: ESTree.Node) =>
      getAncestors(node).some(ancestor => ancestor.type === 'ClassBody')

    const isPrototypeAssignment = (node: ESTree.Node) =>
      getAncestors(node).some(
        ancestor =>
          ancestor.type === 'AssignmentExpression' &&
          (isPrototypeMember(ancestor.left) ||
            (ancestor.left.type === 'MemberExpression' &&
              isPrototypeMember(ancestor.left.object))),
      )

    const returnsImmediately = (node: FunctionNode) =>
      getSingleReturn(node) !== undefined ||
      (node.body !== null && node.body.type !== 'BlockStatement')

    const isSafeTransformation = (node: FunctionNode) => {
      if (
        node.body === null ||
        node.generator ||
        (node.returnType?.typeAnnotation.type === 'TSTypePredicate' &&
          node.returnType.typeAnnotation.asserts) ||
        isOverloadedFunction(node) ||
        (node.id !== null && allowNamedFunctions) ||
        (isPrototypeAssignment(node) && !disallowPrototype) ||
        (singleReturnOnly &&
          (!returnsImmediately(node) ||
            (node.id !== null &&
              node.parent.type === 'ExportDefaultDeclaration')))
      ) {
        return false
      }

      const tokens = sourceCode.getTokens(node)

      return !tokens.some(
        (token, tokenIndex) =>
          (token.type === 'Keyword' &&
            (token.value === 'this' || token.value === 'super')) ||
          (token.type === 'Identifier' && token.value === 'arguments') ||
          (token.type === 'Keyword' &&
            token.value === 'new' &&
            tokens[tokenIndex + 1]?.value === '.' &&
            tokens[tokenIndex + 2]?.value === 'target'),
      )
    }

    const getBodySource = (node: FunctionNode) => {
      const returnStatement = getSingleReturn(node)

      if (returnStatement?.argument && returnStyle !== 'explicit') {
        const returnValue = sourceCode.getText(returnStatement.argument)

        return returnStatement.argument.type === 'ObjectExpression'
          ? `(${returnValue})`
          : returnValue
      }

      if (node.body?.type !== 'BlockStatement' && returnStyle !== 'implicit') {
        return `{ return ${sourceCode.getText(node.body)} }`
      }

      return sourceCode.getText(node.body)
    }

    const writeArrowFunction = (node: FunctionNode) => {
      const asyncModifier = node.async ? 'async ' : ''
      const typeParameters = node.typeParameters
        ? sourceCode.getText(node.typeParameters)
        : ''
      const parameters = node.params
        .map(parameter => sourceCode.getText(parameter))
        .join(', ')
      const returnType = node.returnType
        ? sourceCode.getText(node.returnType)
        : ''

      return `${asyncModifier}${typeParameters}(${parameters})${returnType} => ${getBodySource(node)}`
    }

    const getMessageId = (node: FunctionNode) =>
      singleReturnOnly && returnsImmediately(node)
        ? 'preferSingleReturn'
        : 'preferArrow'

    const checkFunction = (node: FunctionNode) => {
      if (!isSafeTransformation(node)) {
        return
      }

      context.report({
        node,
        messageId: getMessageId(node),
        fix: fixer => {
          const arrowFunction = writeArrowFunction(node)

          if (node.type === 'FunctionDeclaration') {
            return fixer.replaceText(
              node,
              node.parent.type === 'ExportDefaultDeclaration'
                ? `${arrowFunction};`
                : `const ${node.id?.name} = ${arrowFunction};`,
            )
          }

          return fixer.replaceText(node, arrowFunction)
        },
      })
    }

    return {
      FunctionDeclaration: checkFunction,
      FunctionExpression: (node: ESTree.Function) => {
        if (
          node.parent.type !== 'MethodDefinition' &&
          node.parent.type !== 'Property'
        ) {
          checkFunction(node)
        }
      },
      ':matches(MethodDefinition, Property)[key.name][value.type="FunctionExpression"][kind!=/^(get|set)$/]':
        (node: ESTree.MethodDefinition | ESTree.ObjectMethodProperty) => {
          if (
            !isSafeTransformation(node.value) ||
            (isWithinClassBody(node.value) && !classPropertiesAllowed) ||
            node.key.type !== 'Identifier'
          ) {
            return
          }

          const propertyName = node.key.name
          const staticModifier =
            node.type === 'MethodDefinition' && node.static ? 'static ' : ''

          context.report({
            node: node.value,
            messageId: getMessageId(node.value),
            fix: fixer =>
              fixer.replaceText(
                node,
                isWithinClassBody(node)
                  ? `${staticModifier}${propertyName} = ${writeArrowFunction(node.value)};`
                  : `${propertyName}: ${writeArrowFunction(node.value)}`,
              ),
          })
        },
      ArrowFunctionExpression: (node: ESTree.ArrowFunctionExpression) => {
        const needsExplicitReturn =
          returnStyle === 'explicit' && node.body.type !== 'BlockStatement'
        const needsImplicitReturn =
          returnStyle === 'implicit' && getSingleReturn(node)?.argument != null

        if (
          (needsExplicitReturn || needsImplicitReturn) &&
          isSafeTransformation(node)
        ) {
          context.report({
            node,
            messageId: needsExplicitReturn
              ? 'preferExplicit'
              : 'preferImplicit',
            fix: fixer => fixer.replaceText(node, writeArrowFunction(node)),
          })
        }
      },
    }
  },
})
