import type {ESTree} from '@oxlint/plugins'

export type Identifier =
  | ESTree.BindingIdentifier
  | ESTree.IdentifierName
  | ESTree.IdentifierReference
  | ESTree.LabelIdentifier
export type ImportClause = ESTree.ImportDeclarationSpecifier
export type Literal =
  | ESTree.BigIntLiteral
  | ESTree.BooleanLiteral
  | ESTree.NullLiteral
  | ESTree.NumericLiteral
  | ESTree.RegExpLiteral
  | ESTree.StringLiteral
export type ObjectLiteralElementLike =
  | ESTree.ObjectMethodProperty
  | ESTree.ObjectProperty
  | ESTree.SpreadElement
export type Parameter = ESTree.ParamPattern
export type Property = Extract<ESTree.Node, {type: 'Property'}>
export type TypeNode = ESTree.TSType
