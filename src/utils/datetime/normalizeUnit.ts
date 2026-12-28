import type {DateUnit} from '@/utils/datetime/types'

export const normalizeUnit = (unit: DateUnit) => unit.replace(/s$/, '')
