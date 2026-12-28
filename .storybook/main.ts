// This file has been automatically migrated to valid ESM format by Storybook.
import {createRequire} from 'node:module'
import path, {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {StorybookConfig} from '@storybook/react-native-web-vite'
import {mergeConfig} from 'vite'
import svgr from 'vite-plugin-svgr'
import alias from '../.config/alias.js'
import {accessCodeAlias} from './mocks/access-code/alias.ts'
import {boatChargingAlias} from './mocks/boat-charging/alias.ts'
import {parkingAlias} from './mocks/parking/alias.ts'
import {wasteGuideAlias} from './mocks/waste-guide/alias.ts'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const require = createRequire(import.meta.url)

const aliases = Object.entries(alias as Record<string, string>).map(
  ([find, replacement]) => ({
    find,
    replacement: path.resolve(__dirname, `.${replacement}`),
  }),
)

const config: StorybookConfig = {
  addons: [
    '@storybook/addon-a11y',
    '@storybook/addon-designs',
    '@storybook/addon-docs',
  ],

  framework: {
    name: '@storybook/react-native-web-vite',
    options: {
      builder: {},
      pluginReactOptions: {
        babel: {
          parserOpts: {
            plugins: [],
          },
        },
      },
    },
  },

  core: {
    builder: '@storybook/builder-vite',
    disableTelemetry: true,
  },

  docs: {},

  refs: {
    'amsterdam-design-system': {
      title: 'Amsterdam Design System',
      url: 'https://designsystem.amsterdam',
    },
  },

  staticDirs: ['./public'],
  stories: [
    './docs/*.mdx',
    '../src/**/*.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],

  viteFinal: viteConfig =>
    mergeConfig(viteConfig, {
      build: {
        commonjsOptions: {
          transformMixedEsModules: true,
        },
      },
      plugins: [
        svgr({
          svgrOptions: {
            exportType: 'default',
          },
          include: '**/*.svg',
        }),
      ],
      resolve: {
        // this list is ordered: higher items are matched first
        alias: [
          {
            find: '@/hooks/accessibility/useAccessibilityAutoFocus',
            replacement:
              require.resolve('./mocks/accessibility/useAccessibilityAutoFocus.ts'),
          },
          {
            find: '@/components/features/map/clusters/Clusterer',
            replacement: require.resolve('./mocks/react-native-maps/index.tsx'),
          },
          {
            find: 'react-native-maps',
            replacement: require.resolve('./mocks/react-native-maps/index.tsx'),
          },
          {
            find: 'react-native-barcode-creator',
            replacement:
              require.resolve('./mocks/react-native-barcode-creator'),
          },
          {
            find: 'react-native-safe-area-context',
            replacement: require.resolve('./mocks/safe-area-context'),
          },
          {
            find: 'react-native-keyboard-controller',
            replacement:
              require.resolve('./mocks/react-native-keyboard-controller'),
          },
          {
            find: 'react-native-linear-gradient',
            replacement:
              require.resolve('./mocks/react-native-linear-gradient'),
          },
          {
            find: 'react-native-restart-newarch',
            replacement:
              require.resolve('./mocks/react-native-restart-newarch'),
          },
          {
            find: 'react-native',
            replacement: 'react-native-web',
          },
          {
            find: '@env',
            replacement: require.resolve('./mocks/env'),
          },
          {
            find: '@notifee/react-native',
            replacement: require.resolve('./mocks/notifee'),
          },
          {
            find: '@react-native-firebase/messaging',
            replacement: require.resolve('./mocks/firebase'),
          },
          {
            find: '@microsoft/applicationinsights-web',
            replacement: require.resolve('./mocks/application-insights-web'),
          },
          {
            find: 'react-native-date-picker',
            replacement: require.resolve('./mocks/react-native-date-picker'),
          },
          {
            find: 'expo-brightness',
            replacement: require.resolve('./mocks/expo-brightness'),
          },
          {
            find: 'expo-clipboard',
            replacement: require.resolve('./mocks/expo-clipboard'),
          },
          {
            find: 'expo-modules-core',
            replacement: require.resolve('./mocks/expo-modules-core'),
          },
          {
            find: 'expo-secure-store',
            replacement: require.resolve('./mocks/expo-secure-store'),
          },
          {
            find: 'expo-screen-orientation',
            replacement: require.resolve('./mocks/expo-screen-orientation'),
          },
          {
            find: '@/services/fetchBaseQuery',
            replacement: require.resolve('./mocks/api/index.ts'),
          },
          ...parkingAlias,
          ...accessCodeAlias,
          ...boatChargingAlias,
          ...wasteGuideAlias,
          ...aliases,
        ],
      },
    }),

  typescript: {
    reactDocgen: 'react-docgen-typescript',
  },
}

export default config
