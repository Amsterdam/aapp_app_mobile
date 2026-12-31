import path from 'node:path'
import type {ESTree, Visitor} from '@oxlint/plugins'
import moduleVisitorImport from 'eslint-module-utils/moduleVisitor'
import pkgUpImport from 'eslint-module-utils/pkgUp'
import {createRule} from './utils/createRule.mts'
import type {Literal} from './utils/oxlintAstTypes.mts'

type ModuleVisitor = (
  visitor: (source: ESTree.Node, importer: unknown) => unknown,
  options?: {
    amd?: boolean
    commonjs?: boolean
    esmodule?: boolean
    ignore?: string[]
  },
) => object

type PackageJsonPathLookup = (options?: {cwd?: string}) => string | null

type DefaultExport<TValue> = TValue | {default: TValue}

const messages = {
  noCrossModuleImport:
    'Imports between modules are not allowed (from "{{sourceModuleName}}" to "{{targetModuleName}}")',
}

const hasDefaultExport = <TValue,>(
  value: unknown,
): value is {default: TValue} =>
  typeof value === 'object' && value !== null && 'default' in value

const resolveDefaultExport = <TValue,>(value: DefaultExport<TValue>): TValue =>
  hasDefaultExport<TValue>(value) ? value.default : value

const moduleVisitor = resolveDefaultExport(
  moduleVisitorImport as unknown as DefaultExport<ModuleVisitor>,
)
const pkgUp = resolveDefaultExport(
  pkgUpImport as unknown as DefaultExport<PackageJsonPathLookup>,
)

const isStringLiteral = (
  source: ESTree.Node,
): source is Literal & {raw: string; value: string} =>
  source.type === 'Literal' &&
  typeof source.value === 'string' &&
  typeof source.raw === 'string'

const toUnixPath = (value: string): string => value.replaceAll('\\\\', '/')

const nonModuleFolders = new Set([
  'generated',
  'utils',
  'types',
  'stacks',
  'modules',
])

const getSourceModuleName = (
  filePath: string,
  sourceModulesDirectoryPath: string,
): string | null => {
  const relativePath = path.relative(sourceModulesDirectoryPath, filePath)

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    return null
  }

  const [possibleModuleName] = relativePath.split(path.sep)

  if (!nonModuleFolders.has(possibleModuleName)) {
    return possibleModuleName
  }

  return null
}

const isAllowedModulePublicImport = (
  resolvedImportPath: string,
  sourceModulesDirectoryPath: string,
  targetModuleName: string,
): boolean => {
  const targetModuleDirectoryPath = path.join(
    sourceModulesDirectoryPath,
    targetModuleName,
  )
  const relativeImportPath = path.relative(
    targetModuleDirectoryPath,
    resolvedImportPath,
  )

  if (
    relativeImportPath.startsWith('..') ||
    path.isAbsolute(relativeImportPath)
  ) {
    return false
  }

  return [
    relativeImportPath === 'exports',
    relativeImportPath.startsWith(`exports${path.sep}`),
    relativeImportPath === 'routes',
    relativeImportPath === 'routes.ts',
    relativeImportPath === 'routes.tsx',
  ].some(Boolean)
}

const resolveImportPath = (
  sourceValue: string,
  sourceFileDirectoryPath: string,
  sourceDirectoryPath: string,
): string | null => {
  if (sourceValue.startsWith('.')) {
    return path.resolve(sourceFileDirectoryPath, sourceValue)
  }

  if (sourceValue.startsWith('@/')) {
    return path.resolve(sourceDirectoryPath, sourceValue.replace('@/', ''))
  }

  return null
}

export const rule = createRule({
  name: 'no-cross-module-import',
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow imports from one module into another module',
    },
    messages,
    schema: [],
    defaultOptions: [],
  },
  create: context =>
    moduleVisitor(
      (source: ESTree.Node) => {
        if (!isStringLiteral(source)) {
          return
        }

        const currentFilePath = context.physicalFilename ?? context.filename
        const currentFileDirectoryPath = path.dirname(currentFilePath)
        const packageJsonFilePath = pkgUp({cwd: currentFileDirectoryPath})

        if (!packageJsonFilePath) {
          return
        }

        const packageDirectoryPath = path.dirname(packageJsonFilePath)
        const sourceDirectoryPath = path.join(packageDirectoryPath, 'src')
        const sourceModulesDirectoryPath = path.join(
          sourceDirectoryPath,
          'modules',
        )

        const sourceModuleName = getSourceModuleName(
          currentFilePath,
          sourceModulesDirectoryPath,
        )

        if (!sourceModuleName) {
          return
        }

        const resolvedImportPath = resolveImportPath(
          source.value,
          currentFileDirectoryPath,
          sourceDirectoryPath,
        )

        if (!resolvedImportPath) {
          return
        }

        const targetModuleName = getSourceModuleName(
          resolvedImportPath,
          sourceModulesDirectoryPath,
        )

        if (!targetModuleName || sourceModuleName === targetModuleName) {
          return
        }

        if (
          isAllowedModulePublicImport(
            resolvedImportPath,
            sourceModulesDirectoryPath,
            targetModuleName,
          )
        ) {
          return
        }

        context.report({
          node: source,
          messageId: 'noCrossModuleImport',
          data: {
            sourceModuleName: toUnixPath(sourceModuleName),
            targetModuleName: toUnixPath(targetModuleName),
          },
        })
      },
      {commonjs: true},
    ) as Visitor,
})
