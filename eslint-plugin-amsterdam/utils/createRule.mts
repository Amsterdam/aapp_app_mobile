import {defineRule} from '@oxlint/plugins'
import type {CreateRule, Rule} from '@oxlint/plugins'

type RuleDefinition = Omit<CreateRule, 'meta'> & {
  meta: NonNullable<CreateRule['meta']>
  name: string
}

export const createRule = ({name, ...definition}: RuleDefinition): Rule =>
  defineRule({
    ...definition,
    meta: {
      ...definition.meta,
      docs: {
        ...definition.meta.docs,
        url: name,
      },
    },
  })
