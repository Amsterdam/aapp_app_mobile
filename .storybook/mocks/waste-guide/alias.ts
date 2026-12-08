import path from 'node:path'
import {fileURLToPath} from 'node:url'

const directoryName = path.dirname(fileURLToPath(import.meta.url))

export const wasteGuideAlias = [
  {
    find: '@/modules/waste-guide/hooks/useGetWasteGuide',
    replacement: path.resolve(directoryName, './index.tsx'),
  },
]
