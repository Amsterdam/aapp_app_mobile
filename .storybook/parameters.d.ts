import 'storybook/internal/types'
import type {AccessCodeStorybookParameters} from './mocks/access-code'
import type {BottomSheetStorybookParameters} from './mocks/bottom-sheet'
import type {ParkingStorybookParameters} from './mocks/parking'
import type {WasteGuideStorybookParameters} from './mocks/waste-guide'

declare module 'storybook/internal/types' {
  interface Parameters {
    accessCode?: AccessCodeStorybookParameters
    bottomSheet?: BottomSheetStorybookParameters
    parking?: ParkingStorybookParameters
    wasteGuide?: WasteGuideStorybookParameters
  }
}
