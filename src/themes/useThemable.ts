import {useMemo} from 'react'
import {Theme} from '@/themes/themes'
import {useTheme} from '@/themes/useTheme'

// oxlint-disable-next-line typescript/no-unnecessary-type-constraint, typescript/no-explicit-any
type Generator<T extends any> = (theme: Theme) => T

/**
 * Generator function that allows using a `theme`.
 * @param fn The function in which the theme is used.
 */
// oxlint-disable-next-line typescript/no-unnecessary-type-constraint, typescript/no-explicit-any
export const useThemable = <T extends any>(fn: Generator<T>) => {
  const theme = useTheme()

  return useMemo(() => fn(theme), [fn, theme])
}
