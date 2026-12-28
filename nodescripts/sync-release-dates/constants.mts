import type {EnvironmentSubDomain} from './types.mts'

export const MAX_SUPPORTED_VERSIONS = 2 // 1 supported + 1 deprecated
export const RELEASE_VERSION_PATTERN =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export const WEEK = 7 * DAY

export const ENVIRONMENTS: EnvironmentSubDomain[] = [
  'ontw',
  'test',
  'acc',
  'prod',
]

export const STORE_RELEASE_VERSION_ENV_IDS = [
  'IOS_VERSION_NUMBER_LIVE',
  'IOS_VERSION_NUMBER_REVIEW',
  'ANDROID_VERSION_NUMBER_LIVE',
  'ANDROID_VERSION_NUMBER_REVIEW',
] as const
