import sonarjs from 'eslint-plugin-sonarjs'
import {defineConfig} from 'oxlint'
import {eslintPluginTestOverrides} from './oxlint-overrides/eslint-plugin-test.overrides.mts'
import {javascriptOverrides} from './oxlint-overrides/javascript.overrides.mts'
import {nativeModulesOverrides} from './oxlint-overrides/native-modules.overrides.mts'
import {nodeScriptsOverrides} from './oxlint-overrides/nodescripts.overrides.mts'
import {providersOverrides} from './oxlint-overrides/providers.overrides.mts'
import {salesforceMessagingOverrides} from './oxlint-overrides/salesforce-messaging.overrides.mts'
import {storybookStoriesOverrides} from './oxlint-overrides/storybook-stories.overrides.mts'
import {storybookOverrides} from './oxlint-overrides/storybook.overrides.mts'
import {testsOverrides} from './oxlint-overrides/tests.overrides.mts'
import {typescriptOverrides} from './oxlint-overrides/typescript.overrides.mts'
import {getRulesFromPluginConfig} from './oxlint.utils.mts'

const sonarjsRecommendedLegacyRules = getRulesFromPluginConfig(
  sonarjs,
  'recommended-legacy',
)

// oxlint-disable-next-line import/no-default-export
export default defineConfig({
  plugins: ['typescript', 'unicorn', 'oxc', 'react', 'import', 'node', 'jest'],
  jsPlugins: [
    './eslint-plugin-amsterdam/index.mts',
    '@react-native/eslint-plugin',
    '@e18e/eslint-plugin',
    'eslint-plugin-react-native',
    'eslint-plugin-storybook',
    'eslint-plugin-sonarjs',
    'eslint-plugin-typescript-sort-keys',
    {
      // only imported for the jsx-sort-props rule
      name: 'react-js',
      specifier: 'eslint-plugin-react',
    },
  ],
  categories: {
    correctness: 'error',
  },
  options: {typeAware: true},
  rules: {
    ...sonarjsRecommendedLegacyRules,
    'dot-notation': 'warn',
    eqeqeq: ['warn', 'always', {null: 'ignore'}],
    'jest/require-to-throw-message': 'warn',
    'eslint/no-console': 'error',
    'eslint/func-style': ['warn', 'expression', {allowTypeAnnotation: true}],
    'react/exhaustive-deps': ['error', {additionalHooks: '(useAsync)'}],
    'react/rules-of-hooks': 'error',
    'react/jsx-no-comment-textnodes': 'error',
    'react/no-did-mount-set-state': 'warn',
    'react/no-did-update-set-state': 'warn',
    'react/no-unstable-nested-components': 'warn',
    'react/self-closing-comp': 'warn',
    'react/preserve-manual-memoization': 'warn', // TODO: Fix occurrences and remove rule/set rule to 'error' https://gemeente-amsterdam.atlassian.net/browse/AM-1253
    'react/immutability': 'warn', // TODO: Fix occurrences and remove rule/set rule to 'error' https://gemeente-amsterdam.atlassian.net/browse/AM-1253
    'react/only-export-components': 'warn',
    'react/set-state-in-effect': 'warn', // TODO: Fix occurrences and remove rule/set rule to 'error' https://gemeente-amsterdam.atlassian.net/browse/AM-1253
    'react/purity': 'warn', // TODO: Fix occurrences and remove rule/set rule to 'error' https://gemeente-amsterdam.atlassian.net/browse/AM-1253
    'react/static-components': 'warn', // TODO: Fix occurrences and remove rule/set rule to 'error' https://gemeente-amsterdam.atlassian.net/browse/AM-1253
    'react/refs': 'warn', // TODO: Fix occurrences and remove rule/set rule to 'error' https://gemeente-amsterdam.atlassian.net/browse/AM-1253
    'react-js/jsx-sort-props': ['error', {ignoreCase: true}],
    'react-native/no-raw-text': [
      'error',
      {
        skip: [
          'Phrase',
          'Paragraph',
          'InlineLink',
          'ExternalInlineLink',
          'AccessibleText',
        ],
      },
    ],
    'amsterdam/prefer-arrow-functions': [
      'error',
      {
        returnStyle: 'implicit',
      },
    ],
    'react-native/no-single-element-style-arrays': 'warn',
    'react-native/no-inline-styles': 'warn',
    '@react-native/no-deep-imports': 'warn',
    'e18e/ban-dependencies': 'warn',
    'jest/no-disabled-tests': 'warn',
    'jest/no-focused-tests': 'warn',
    'jest/no-identical-title': 'warn',
    'jest/valid-expect': 'warn',
    'no-empty-function': 'warn',
    'typescript/no-meaningless-void-operator': 'off',
    'typescript/no-useless-default-assignment': 'off',
    'sonarjs/no-misleading-array-reverse': 'off', // not (yet) supported in Hermes
    'sonarjs/no-ignored-exceptions': 'off', // does not (yet) detect a correct catch implementation
    'sonarjs/no-nested-conditional': 'off',
    'sonarjs/todo-tag': 'off',
    'sonarjs/no-selector-parameter': 'off',
    'sonarjs/void-use': 'off',
    'sonarjs/prefer-specific-assertions': 'warn',
    'sonarjs/no-redundant-optional': 'off',
    'sonarjs/parameterized-tests': 'warn',
    'sonarjs/assertions-in-tests': 'warn',
    'sonarjs/deprecation': 'off',
    'sonarjs/synchronous-suite-callback': 'warn',
    'sonarjs/function-return-type': 'off', // temporarily off because of the high number of hits
    'eslint/no-async-promise-executor': 'warn',
    'amsterdam/jsx-no-explicit-spread': 'error',
    'amsterdam/named-component-props': 'warn',
    'amsterdam/no-relative-file-import': 'warn',
    'amsterdam/no-type-import-for-function-component': 'warn',
    'amsterdam/exported-component-requires-stories': 'warn',
    'amsterdam/jsx-strict-logical-expression': 'error',
    'amsterdam/jsx-prefer-coerced-and-over-null-ternary': 'error',
    'amsterdam/todo-comment-requires-ticket': 'warn',
    'amsterdam/no-navigation-hooks-in-screens': 'error',
    'amsterdam/todo-comment-for-current-branch-must-be-resolved': 'error',
    'amsterdam/no-mixed-async-styles': 'warn',
    'amsterdam/padding-line-between-statements': [
      'warn',
      {
        blankLine: 'always',
        prev: '*',
        next: ['block', 'block-like', 'return'],
      },
      {
        blankLine: 'always',
        prev: ['block', 'block-like'],
        next: '*',
      },
      {
        blankLine: 'always',
        prev: ['const', 'let', 'var'],
        next: '*',
      },
      {
        blankLine: 'any',
        prev: ['const', 'let', 'var'],
        next: ['const', 'let', 'var'],
      },
    ],
    'amsterdam/no-cross-module-import': 'error',
    'node/handle-callback-err': 'warn',
    'node/no-mixed-requires': 'warn',
    'node/no-new-require': 'warn',
    'node/no-path-concat': 'warn',
    'node/no-process-env': 'error',
    'no-regex-spaces': 'warn',
    'no-alert': 'warn',
    'no-div-regex': 'warn',
    'no-extend-native': ['warn', {exceptions: []}],
    'no-extra-bind': 'warn',
    'no-fallthrough': [
      'warn',
      {allowEmptyCase: false, reportUnusedFallthroughComment: false},
    ],
    'no-implied-eval': 'warn',
    'no-labels': ['warn', {allowLoop: false, allowSwitch: false}],
    'no-lone-blocks': 'warn',
    'no-new': 'warn',
    'no-object-constructor': 'warn',
    'no-new-func': 'error',
    'no-new-wrappers': 'warn',
    'no-proto': 'warn',
    'no-return-assign': ['warn', 'except-parens'],
    'no-script-url': 'warn',
    'no-self-compare': 'warn',
    'no-sequences': ['warn', {allowInParentheses: true}],
    radix: 'warn',
    yoda: ['warn', 'never', {exceptRange: false, onlyEquality: false}],
    'no-label-var': 'warn',
    'no-array-constructor': 'warn',
    'no-bitwise': ['warn', {allow: [], int32Hint: false}],
    'no-shadow': 'error',
    'no-void': ['error', {allowAsStatement: true}],
    'import/namespace': 'off',
    'import/no-default-export': 'error',
    'import/newline-after-import': 'error',
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: '@/providers/piwik.context',
            importNames: ['PiwikContext'],
            message:
              'Do not use PiwikContext directly. The logging methods are exposed via the usePiwik hook.',
          },
          {
            name: '@react-navigation/stack',
            importNames: ['createStackNavigator'],
            message:
              'Import createStackNavigator from @/utils/navigation/createStackNavigator.',
          },
          {
            name: '@react-native-community/netinfo',
            message: 'Get the internet state from the internet redux slice.',
          },
          {
            name: 'react-native-date-picker',
            importNames: ['default'],
            message: 'Import DatePicker from @/components/ui/forms',
          },
          {
            name: 'dayjs',
            importNames: ['default'],
            message:
              'Import dayjs from @/utils/datetime to prevent timezone issues.',
          },
          {
            name: 'react-native-device-info',
            importNames: ['getUniqueId', 'getUniqueIdSync'],
            message:
              'Do not use getUniqueId, this is considered personal (privacy sensitive) information.',
          },
          {
            name: 'react-redux',
            importNames: ['useDispatch', 'useSelector', 'useStore'],
            message: 'Import useDispatch and useSelector from @/hooks/redux.',
          },
          {
            name: '@react-navigation/core',
            message: 'Import from @react-navigation/native instead.',
          },
          {
            name: '@react-navigation/native',
            importNames: [
              'NavigationProp',
              'RouteProp',
              'useNavigation',
              'useRoute',
            ],
            message:
              'Import NavigationProp and RouteProp from @/app/navigation/types; useNavigation and useRoute from @/hooks/navigation/.',
          },
          {
            name: 'react-native',
            importNames: ['Pressable', 'PressableProps'],
            message:
              'Import Pressable and PressableProps from @/components/ui/buttons/Pressable.',
          },
          {
            name: 'react-native-maps',
            importNames: ['Marker'],
            message: 'Import Marker from @/components/features/map/marker.',
          },
          {
            name: 'react-native-clusterer',
            importNames: ['Clusterer'],
            message:
              'Import Clusterer from @/components/features/map/cluster/Clusterer.',
          },
          {
            name: 'react-native-reanimated-carousel',
            importNames: ['default', 'Pagination'],
            message:
              'Import Carousel and Pagination from @/components/ui/carousel/Carousel.',
          },
        ],
        patterns: [
          {
            group: ['storybook', '@storybook/*', '@storybook/*/*'],
            message:
              'Only import storybook imports in stories and storybook files',
          },
        ],
      },
    ],
  },
  env: {
    builtin: true,
  },
  overrides: [
    nodeScriptsOverrides,
    javascriptOverrides,
    typescriptOverrides,
    providersOverrides,
    eslintPluginTestOverrides,
    nativeModulesOverrides,
    salesforceMessagingOverrides,
    storybookOverrides,
    storybookStoriesOverrides,
    testsOverrides,
  ],
  ignorePatterns: [
    '**/*.d.ts',
    '!.storybook',
    '!.*',
    'node_modules',
    'android',
    'patches',
    'pipelines',
    'storybook-static',
    'coverage',
    '.git',
    'ios',
    '.jest',
    '.expo',
    'android/link-assets-manifest.json',
    'ios/link-assets-manifest.json',
  ],
})
