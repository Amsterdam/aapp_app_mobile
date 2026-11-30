export const validationPatterns = {
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
  numeric: /^\d+$/,
  tel: /^[0-9+\-()\s]+$/,
  url: /^(https?:\/\/|www\.)[^\s]+\.[^\s]+/i,
} as const

type ValidationPatternKey = keyof typeof validationPatterns

/**
 * A util that validates a value against a regex pattern.
 * To be used in form input validation.
 * @param value value to validate
 * @param pattern pattern to use for validation
 * @param invalidText Text to show when validation fails
 * @returns True if the value matches the pattern; otherwise the provided invalidText message.
 */
const validate = (
  value: string,
  pattern: ValidationPatternKey,
  invalidText: string,
) => validationPatterns[pattern].test(value) || invalidText

/**
 * Factory function to create validators
 */
const createValidator =
  (
    pattern: ValidationPatternKey,
    defaultInvalidText = 'Vul een geldige waarde in.',
  ) =>
  (value: string, invalidText = defaultInvalidText) =>
    validate(value, pattern, invalidText)

export const validateEmail = createValidator(
  'email',
  'Vul een geldig e-mailadres in.',
)
