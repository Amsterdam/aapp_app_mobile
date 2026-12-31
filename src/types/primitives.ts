export type Primitives =
  | 'string'
  | 'number'
  | 'bigint'
  | 'boolean'
  | 'symbol'
  | 'undefined'
  | 'object'
  | 'function'

export type StringToPrimitive<T extends Primitives> = T extends 'string'
  ? string
  : T extends 'number'
    ? number
    : T extends 'bigint'
      ? bigint
      : T extends 'boolean'
        ? boolean
        : T extends 'symbol'
          ? symbol
          : T extends 'undefined'
            ? undefined
            : T extends 'object'
              ? object
              : T extends 'function'
                ? // oxlint-disable-next-line typescript/no-unsafe-function-type
                  Function
                : never
