import type {ESTree, Context, Fix, Fixer, SourceCode} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'
import type {Parameter, TypeNode} from './utils/oxlintAstTypes.mts'

const messages = {
  noCombinedTypeForComponentProps:
    'Use a single named props type for component "{{name}}" instead of an inline or combined type annotation.',
}

type DisallowedComponentPropsType =
  | ESTree.TSIntersectionType
  | ESTree.TSUnionType
  | ESTree.TSTypeLiteral
type FunctionLikeComponentNode =
  | ESTree.ArrowFunctionExpression
  | ESTree.Function
type ReportTarget = FunctionLikeComponentNode | ESTree.VariableDeclarator
type TypeNameDeclaration =
  | ESTree.TSInterfaceDeclaration
  | ESTree.TSTypeAliasDeclaration
type ComponentDeclarationNode =
  | ESTree.ExportDefaultDeclaration
  | ESTree.ExportNamedDeclaration
  | ESTree.Function
  | ESTree.VariableDeclaration

const reactFunctionComponentTypeNames = new Set(['FC', 'FunctionComponent'])

const isDisallowedComponentPropsType = (
  node: TypeNode | undefined,
): node is DisallowedComponentPropsType =>
  node?.type === 'TSIntersectionType' ||
  node?.type === 'TSUnionType' ||
  node?.type === 'TSTypeLiteral'

const isComponentName = (name: string): boolean => /^[A-Z]/.test(name)

const isScopeBoundary = (
  node: ESTree.Node | undefined,
): node is ESTree.Program | ESTree.BlockStatement =>
  node?.type === 'Program' || node?.type === 'BlockStatement'

const isExportDeclaration = (
  node: ESTree.Node | undefined,
): node is ESTree.ExportDefaultDeclaration | ESTree.ExportNamedDeclaration =>
  node?.type === 'ExportDefaultDeclaration' ||
  node?.type === 'ExportNamedDeclaration'

const isTypeNameDeclaration = (
  node: ESTree.Node,
): node is TypeNameDeclaration =>
  node.type === 'TSInterfaceDeclaration' ||
  node.type === 'TSTypeAliasDeclaration'

const getTypeDeclarationName = (node: ESTree.Node): string | null => {
  if (isTypeNameDeclaration(node)) {
    return node.id.name
  }

  if (isExportDeclaration(node) && node.declaration) {
    return isTypeNameDeclaration(node.declaration)
      ? node.declaration.id.name
      : null
  }

  return null
}

const scopeHasTypeWithName = (
  boundaryNode: ESTree.Program | ESTree.BlockStatement,
  typeName: string,
): boolean =>
  boundaryNode.body.some(
    statement => getTypeDeclarationName(statement) === typeName,
  )

const getPropsTypeName = (
  boundaryNode: ESTree.Program | ESTree.BlockStatement,
  componentName: string,
  isExportedComponent: boolean,
): string | null => {
  if (isExportedComponent && !scopeHasTypeWithName(boundaryNode, 'Props')) {
    return 'Props'
  }

  const componentPropsTypeName = `${componentName}Props`

  return scopeHasTypeWithName(boundaryNode, componentPropsTypeName)
    ? null
    : componentPropsTypeName
}

const isReactFunctionComponentReference = (
  node: ESTree.TSTypeReference,
): boolean => {
  if (node.typeName.type === 'Identifier') {
    return reactFunctionComponentTypeNames.has(node.typeName.name)
  }

  if (node.typeName.type === 'ThisExpression') {
    return false
  }

  return (
    node.typeName.left.type === 'Identifier' &&
    node.typeName.left.name === 'React' &&
    reactFunctionComponentTypeNames.has(node.typeName.right.name)
  )
}

const getComponentNameFromFunction = (
  node: FunctionLikeComponentNode,
): string | null => {
  if (node.type === 'FunctionDeclaration' && node.id) {
    return isComponentName(node.id.name) ? node.id.name : null
  }

  if (
    node.parent?.type === 'VariableDeclarator' &&
    node.parent.id.type === 'Identifier' &&
    isComponentName(node.parent.id.name)
  ) {
    return node.parent.id.name
  }

  return null
}

const hasTypeAnnotation = (
  node: Parameter,
): node is Exclude<Parameter, ESTree.TSParameterProperty> & {
  typeAnnotation: ESTree.TSTypeAnnotation
} => 'typeAnnotation' in node && node.typeAnnotation != null

const getComponentDeclarationNode = (
  node: ReportTarget,
): ComponentDeclarationNode | null => {
  if (node.type === 'FunctionDeclaration') {
    return isExportDeclaration(node.parent) ? node.parent : node
  }

  const variableDeclarator =
    node.type === 'VariableDeclarator'
      ? node
      : node.parent?.type === 'VariableDeclarator'
        ? node.parent
        : null

  if (
    !variableDeclarator ||
    variableDeclarator.parent?.type !== 'VariableDeclaration'
  ) {
    return null
  }

  return isExportDeclaration(variableDeclarator.parent.parent)
    ? variableDeclarator.parent.parent
    : variableDeclarator.parent
}

const getDeclarationBoundary = (
  declarationNode: ComponentDeclarationNode,
): ESTree.Program | ESTree.BlockStatement | null =>
  isScopeBoundary(declarationNode.parent) ? declarationNode.parent : null

const isExportedComponentDeclaration = (
  declarationNode: ComponentDeclarationNode,
): boolean => isExportDeclaration(declarationNode)

const getIndentation = (node: ESTree.Node): string =>
  ' '.repeat(node.loc.start.column)

const getInsertionIndex = (
  sourceCode: Readonly<SourceCode>,
  declarationNode: ComponentDeclarationNode,
): number => {
  const leadingComments = sourceCode.getCommentsBefore(declarationNode)

  if (leadingComments.length === 0) {
    return declarationNode.range[0]
  }

  let insertionComment = leadingComments.at(-1)

  if (!insertionComment) {
    return declarationNode.range[0]
  }

  let nextStartLine = declarationNode.loc.start.line

  for (let index = leadingComments.length - 1; index >= 0; index -= 1) {
    const comment = leadingComments[index]

    if (comment.loc.end.line + 1 < nextStartLine) {
      break
    }

    insertionComment = comment
    nextStartLine = comment.loc.start.line
  }

  return insertionComment.range[0]
}

const getTypeParameterDeclaration = (
  targetNode: ReportTarget,
): ESTree.TSTypeParameterDeclaration | undefined => {
  if ('typeParameters' in targetNode && targetNode.typeParameters) {
    return targetNode.typeParameters
  }

  if (
    targetNode.type === 'VariableDeclarator' &&
    targetNode.init &&
    'typeParameters' in targetNode.init &&
    targetNode.init.typeParameters
  ) {
    return targetNode.init.typeParameters
  }

  return undefined
}

const getTypeParameterDeclarationText = (
  sourceCode: Readonly<SourceCode>,
  targetNode: ReportTarget,
): string => {
  const typeParameterDeclaration = getTypeParameterDeclaration(targetNode)

  if (
    !typeParameterDeclaration ||
    typeParameterDeclaration.params.length === 0
  ) {
    return ''
  }

  const renderedParams = typeParameterDeclaration.params.map(typeParameter => {
    const constraintText = typeParameter.constraint
      ? ` extends ${sourceCode.getText(typeParameter.constraint)}`
      : ''
    const defaultText = typeParameter.default
      ? ` = ${sourceCode.getText(typeParameter.default)}`
      : ''

    return `${typeParameter.name.name}${constraintText}${defaultText}`
  })

  return `<${renderedParams.join(', ')}>`
}

const getTypeParameterUsageText = (targetNode: ReportTarget): string => {
  const typeParameterDeclaration = getTypeParameterDeclaration(targetNode)

  if (
    !typeParameterDeclaration ||
    typeParameterDeclaration.params.length === 0
  ) {
    return ''
  }

  return `<${typeParameterDeclaration.params.map(param => param.name.name).join(', ')}>`
}

const createFix = (
  fixer: Fixer,
  sourceCode: Readonly<SourceCode>,
  targetNode: ReportTarget,
  componentName: string,
  propsTypeNode: DisallowedComponentPropsType,
): Fix[] | null => {
  const declarationNode = getComponentDeclarationNode(targetNode)

  if (!declarationNode) {
    return null
  }

  const boundaryNode = getDeclarationBoundary(declarationNode)

  if (!boundaryNode) {
    return null
  }

  const propsTypeName = getPropsTypeName(
    boundaryNode,
    componentName,
    isExportedComponentDeclaration(declarationNode),
  )

  if (!propsTypeName) {
    return null
  }

  const indentation = getIndentation(declarationNode)
  const insertionIndex = getInsertionIndex(sourceCode, declarationNode)
  const propsTypeText = sourceCode.getText(propsTypeNode)
  const typeParameterDeclarationText = getTypeParameterDeclarationText(
    sourceCode,
    targetNode,
  )
  const typeParameterUsageText = getTypeParameterUsageText(targetNode)

  return [
    fixer.insertTextBeforeRange(
      [insertionIndex, insertionIndex],
      `${indentation}type ${propsTypeName}${typeParameterDeclarationText} = ${propsTypeText}\n`,
    ),
    fixer.replaceText(
      propsTypeNode,
      `${propsTypeName}${typeParameterUsageText}`,
    ),
  ]
}

const reportIfCombinedPropsAnnotation = (
  node: FunctionLikeComponentNode,
  context: Readonly<Context>,
): void => {
  const componentName = getComponentNameFromFunction(node)

  if (!componentName) {
    return
  }

  const [propsParameter] = node.params

  if (!propsParameter || !hasTypeAnnotation(propsParameter)) {
    return
  }

  const propsType = propsParameter.typeAnnotation.typeAnnotation

  if (!isDisallowedComponentPropsType(propsType)) {
    return
  }

  context.report({
    node: propsType,
    messageId: 'noCombinedTypeForComponentProps',
    data: {name: componentName},
    fix: fixer =>
      createFix(fixer, context.sourceCode, node, componentName, propsType),
  })
}

const reportIfCombinedReactFunctionComponentProps = (
  node: ESTree.VariableDeclarator,
  context: Readonly<Context>,
): void => {
  if (
    node.id.type !== 'Identifier' ||
    !isComponentName(node.id.name) ||
    !node.id.typeAnnotation
  ) {
    return
  }

  const componentName = node.id.name
  const annotatedType = node.id.typeAnnotation.typeAnnotation

  if (
    annotatedType.type !== 'TSTypeReference' ||
    !isReactFunctionComponentReference(annotatedType)
  ) {
    return
  }

  const propsType = annotatedType.typeArguments?.params[0]

  if (!isDisallowedComponentPropsType(propsType)) {
    return
  }

  context.report({
    node: propsType,
    messageId: 'noCombinedTypeForComponentProps',
    data: {name: componentName},
    fix: fixer =>
      createFix(fixer, context.sourceCode, node, componentName, propsType),
  })
}

export const rule = createRule({
  name: 'named-component-props',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow inline object, union, or intersection prop type annotations on React component boundaries',
    },
    fixable: 'code',
    messages,
    schema: [],
    defaultOptions: [],
  },
  create: context => ({
    ArrowFunctionExpression: node => {
      reportIfCombinedPropsAnnotation(node, context)
    },
    FunctionDeclaration: node => {
      reportIfCombinedPropsAnnotation(node, context)
    },
    FunctionExpression: node => {
      reportIfCombinedPropsAnnotation(node, context)
    },
    VariableDeclarator: node => {
      reportIfCombinedReactFunctionComponentProps(node, context)
    },
  }),
})
