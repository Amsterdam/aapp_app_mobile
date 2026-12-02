export type TransformRule = {
  find: RegExp
  replace: string
}

/**
 * Applies transform rules to textual content based on regex pattern matches.
 */
export const transformStringContent = (
  content: string,
  transformRules: readonly TransformRule[] = [],
) =>
  transformRules.reduce(
    (result, {find, replace}) => result.replace(find, replace),
    content,
  )
