import type {FC} from 'react'
import {PersonalDetailsAddressBottomsheet} from '@/modules/user/components/bottomsheet/PersonalDetailsAddressBottomsheet'
import {PersonalDetailsEmailBottomsheet} from '@/modules/user/components/bottomsheet/PersonalDetailsEmailBottomsheet'
import {PersonalDetailsPhoneBottomsheet} from '@/modules/user/components/bottomsheet/PersonalDetailsPhoneBottomsheet'
import {PersonalDetailsPrivacyBottomsheet} from '@/modules/user/components/bottomsheet/PersonalDetailsPrivacyBottomsheet'

export enum PersonalDetailsBottomSheetVariant {
  address = 'address',
  email = 'email',
  phone = 'phone',
  privacy = 'privacy',
}

export const bottomsheetVariants: Record<
  PersonalDetailsBottomSheetVariant,
  FC
> = {
  [PersonalDetailsBottomSheetVariant.privacy]:
    PersonalDetailsPrivacyBottomsheet,
  [PersonalDetailsBottomSheetVariant.address]:
    PersonalDetailsAddressBottomsheet,
  [PersonalDetailsBottomSheetVariant.email]: PersonalDetailsEmailBottomsheet,
  [PersonalDetailsBottomSheetVariant.phone]: PersonalDetailsPhoneBottomsheet,
}
