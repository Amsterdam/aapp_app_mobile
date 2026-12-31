import {rule} from './prefer-arrow-functions.mts'
import {ruleTester} from './utils/ruleTester.mts'

ruleTester.run('prefer-arrow-functions', rule, {
  valid: [
    {
      code: `function getValue() {
  return this.value
}`,
    },
    {
      code: `const getValue = function () {
  return arguments[0]
}`,
    },
    {
      code: `function Example() {
  return new.target
}`,
    },
    {
      code: `function* getValues() {
  yield 1
}`,
    },
    {
      code: `function assertValue(value: unknown): asserts value is string {
  if (typeof value !== 'string') throw new Error('Expected string')
}`,
    },
    {
      code: `function getValue(value: string): string;
function getValue(value: number): number;
function getValue(value: string | number) {
  return value
}`,
    },
    {
      code: `export function getValue(value: string): string;
export function getValue(value: number): number;
export function getValue(value: string | number) {
  return value
}`,
    },
    {
      code: `function getValue() {
  return 1
}`,
      options: [{allowNamedFunctions: true}],
    },
    {
      code: `function getValue() {
  logValue()
  return 1
}`,
      options: [{singleReturnOnly: true}],
    },
    {
      code: `export default function getValue() {
  return 1
}`,
      options: [{singleReturnOnly: true}],
    },
    {
      code: `const getValue = () => {
  return
}`,
      options: [{returnStyle: 'implicit'}],
    },
    {
      code: `const getValue = () => {
  return 1
}`,
      options: [{returnStyle: 'unchanged'}],
    },
    {
      code: `class Example extends Base {
  getValue() {
  return super.getValue()
  }
}`,
      options: [{classPropertiesAllowed: true}],
    },
    {
      code: `const example = {
  get value() {
  return 1
  }
}`,
      options: [{classPropertiesAllowed: true}],
    },
    {
      code: `class ErrorBoundary {
  static getDerivedStateFromError() {
    return {hasError: true}
  }
}`,
    },
    {
      code: `Example.prototype.getValue = function () {
  return 1
}`,
    },
    {
      code: `Example.prototype = {
  getValue() {
    return 1
  }
}`,
    },
  ],
  invalid: [
    {
      code: `function getValue(value: number): number {
  return value
}`,
      output: 'const getValue = (value: number): number => value;',
      errors: [{messageId: 'preferArrow'}],
    },
    {
      code: `const getValue = function (value: number) {
  return value
}`,
      output: 'const getValue = (value: number) => value',
      errors: [{messageId: 'preferArrow'}],
    },
    {
      code: `export default function () {
  return 1
}`,
      output: 'export default () => 1;',
      errors: [{messageId: 'preferArrow'}],
    },
    {
      code: `export async function getValue<Value extends string>(value: Value): Promise<Value> {
  return value
}`,
      output:
        'export const getValue = async <Value extends string>(value: Value): Promise<Value> => value;',
      errors: [{messageId: 'preferArrow'}],
    },
    {
      code: `const getValue = () => 1`,
      output: 'const getValue = () => { return 1 }',
      options: [{returnStyle: 'explicit'}],
      errors: [{messageId: 'preferExplicit'}],
    },
    {
      code: `const getValue = () => {
  return {value: 1}
}`,
      output: 'const getValue = () => ({value: 1})',
      options: [{returnStyle: 'implicit'}],
      errors: [{messageId: 'preferImplicit'}],
    },
    {
      code: `function getValue() {
  return 1
}`,
      output: 'const getValue = () => 1;',
      options: [{singleReturnOnly: true}],
      errors: [{messageId: 'preferSingleReturn'}],
    },
    {
      code: `Example.prototype.getValue = function () {
  return 1
}`,
      output: 'Example.prototype.getValue = () => 1',
      options: [{disallowPrototype: true}],
      errors: [{messageId: 'preferArrow'}],
    },
    {
      code: `function getValue() {
  return
}`,
      output: `const getValue = () => {
  return
};`,
      options: [{returnStyle: 'implicit'}],
      errors: [{messageId: 'preferArrow'}],
    },
    {
      code: `const example = {
  getValue() {
    return 1
  }
}`,
      output: `const example = {
  getValue: () => 1
}`,
      options: [{returnStyle: 'implicit'}],
      errors: [{message: 'Prefer using arrow functions over plain functions'}],
    },
    {
      code: `class Example {
  static getValue() {
    return 1
  }
}`,
      output: `class Example {
  static getValue = () => 1;
}`,
      options: [{classPropertiesAllowed: true, returnStyle: 'implicit'}],
      errors: [{message: 'Prefer using arrow functions over plain functions'}],
    },
    {
      code: `const getValue = () => {
  return 1
}`,
      output: 'const getValue = () => 1',
      options: [{returnStyle: 'implicit'}],
      errors: [
        {
          message:
            'Prefer using implicit returns when the arrow function contain only a return',
        },
      ],
    },
  ],
})
