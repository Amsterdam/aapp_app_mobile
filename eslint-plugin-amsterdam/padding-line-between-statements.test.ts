import {Linter} from 'eslint'
import {rule} from './padding-line-between-statements.mts'
import {ruleTester} from './utils/ruleTester.mts'

const always = {blankLine: 'always', prev: '*', next: '*'}
const never = {blankLine: 'never', prev: '*', next: '*'}
const projectOptions: ComparisonFixture['options'] = [
  {
    blankLine: 'always',
    prev: '*',
    next: ['block', 'block-like', 'return'],
  },
  {
    blankLine: 'always',
    prev: ['block', 'block-like'],
    next: '*',
  },
  {
    blankLine: 'always',
    prev: ['const', 'let', 'var'],
    next: '*',
  },
  {
    blankLine: 'any',
    prev: ['const', 'let', 'var'],
    next: ['const', 'let', 'var'],
  },
]

ruleTester.run('padding-line-between-statements', rule, {
  valid: [
    {
      code: `first();
second();`,
    },
    {
      code: `first();

second();`,
      options: [always],
    },
    {
      code: `first();
second();`,
      options: [never],
    },
    {
      code: `first();
// explanation

second();`,
      options: [always],
    },
    {
      code: `first();
/* multiline
comment */
second();`,
      options: [never],
    },
    {
      code: `if (condition) first();
else second();`,
      options: [always],
    },
    {
      code: `const first = 1;
let second = 2;
var third = 3;`,
      options: projectOptions,
    },
    {
      code: `const first = 1;

let second = 2;`,
      options: projectOptions,
    },
    {
      code: `const first: number = 1;
const second: number = 2;`,
      options: projectOptions,
    },
  ],
  invalid: [
    {
      code: `first();
second();`,
      output: `first();

second();`,
      options: [always],
      errors: [{messageId: 'expectedBlankLine', line: 2}],
    },
    {
      code: 'first(); second();',
      output: `first();

 second();`,
      options: [always],
      errors: [{messageId: 'expectedBlankLine'}],
    },
    {
      code: `first();


second();`,
      output: `first();
second();`,
      options: [never],
      errors: [{messageId: 'unexpectedBlankLine', line: 4}],
    },
    {
      code: `first(); // trailing comment
// leading comment
second();`,
      output: `first(); // trailing comment

// leading comment
second();`,
      options: [always],
      errors: [{messageId: 'expectedBlankLine'}],
    },
    {
      code: `first();

// comment

second();`,
      output: null,
      options: [never],
      errors: [{messageId: 'unexpectedBlankLine'}],
    },
    {
      code: `function example() {
  first();
  return 1;
}`,
      output: `function example() {
  first();

  return 1;
}`,
      options: projectOptions,
      errors: [{messageId: 'expectedBlankLine'}],
    },
    {
      code: `const first = 1;
let second = 2;
useValues();`,
      output: `const first = 1;
let second = 2;

useValues();`,
      options: projectOptions,
      errors: [{messageId: 'expectedBlankLine'}],
    },
    {
      code: `function example(value: number) {
  const result: number = value;
  return result;
}`,
      output: `function example(value: number) {
  const result: number = value;

  return result;
}`,
      options: projectOptions,
      errors: [{messageId: 'expectedBlankLine'}],
    },
    {
      code: `first();
if (condition) {
  second();
}
third();`,
      output: `first();

if (condition) {
  second();
}

third();`,
      options: projectOptions,
      errors: [
        {messageId: 'expectedBlankLine'},
        {messageId: 'expectedBlankLine'},
      ],
    },
  ],
})

type ComparisonFixture = {
  code: string
  options: {
    blankLine: 'always' | 'never' | 'any'
    next: string | string[]
    prev: string | string[]
  }[]
  sourceType?: 'module' | 'script'
}

const statementSamples = {
  '*': 'first();',
  block: '{}',
  'block-like': 'if (condition) {}',
  'cjs-export': 'module.exports.value = 1;',
  'cjs-import': 'const dependency = require("dependency");',
  class: 'class Example {}',
  const: 'const value = 1;',
  debugger: 'debugger;',
  directive: '"use strict";',
  do: 'do {} while (condition);',
  empty: ';',
  export: 'export const value = 1;',
  expression: 'first();',
  for: 'for (;;) {}',
  function: 'function example() {}',
  if: 'if (condition) {}',
  iife: '(() => {})();',
  import: 'import dependency from "dependency";',
  let: 'let value = 1;',
  'multiline-block-like': `if (condition) {
}`,
  'multiline-const': `const value =
  1;`,
  'multiline-expression': `first(
  1
);`,
  'multiline-let': `let value =
  1;`,
  'multiline-var': `var value =
  1;`,
  'singleline-const': 'const value = 1;',
  'singleline-let': 'let value = 1;',
  'singleline-var': 'var value = 1;',
  switch: 'switch (value) {}',
  throw: 'throw new Error("failure");',
  try: 'try {} finally {}',
  var: 'var value = 1;',
  while: 'while (condition) {}',
}

const comparisonFixtures: ComparisonFixture[] = []

for (const [statementType, statement] of Object.entries(statementSamples)) {
  for (const blankLine of ['always', 'never'] as const) {
    const separator = blankLine === 'always' ? '\n' : '\n\n'

    comparisonFixtures.push(
      {
        code: `${statement}${separator}next();`,
        options: [{blankLine, prev: statementType, next: '*'}],
      },
      {
        code: `previous();${separator}${statement}`,
        options: [{blankLine, prev: '*', next: statementType}],
      },
    )
  }
}

const layoutSamples = [
  `first();
second();`,
  `first();

second();`,
  `first(); // trailing
// leading
second();`,
  `first();

// leading
second();`,
  `first();
// leading

second();`,
  `first();

// leading

second();`,
  `first(); /* trailing */
/* leading */
second();`,
  `first();
/* multiline
comment */
second();`,
  `first();
;[1].forEach(next);`,
  `first();

;[1].forEach(next);`,
  `function example() {
  first();
  return 1;
}`,
  `class Example {
  static {
    first();
    second();
  }
}`,
  `switch (value) {
  case 1:
    first();
    break;
  case 2:
    second();
    break;
  default:
    third();
}`,
  `while (condition) {
  first();
  continue;
}`,
  `outer: while (condition) {}
next();`,
  `export default function example() {}
next();`,
  `const value = {};
next();`,
  `if (condition) first();
else second();
next();`,
  'first();\r\n\r\nsecond();',
  'first();\u2028\u2028second();',
  'first();\u2029\u2029second();',
]

for (const code of layoutSamples) {
  comparisonFixtures.push(
    {code, options: [{blankLine: 'always', prev: '*', next: '*'}]},
    {code, options: [{blankLine: 'never', prev: '*', next: '*'}]},
    {code, options: projectOptions},
  )
}

for (const statementType of ['break', 'continue', 'return']) {
  for (const blankLine of ['always', 'never'] as const) {
    const separator = blankLine === 'always' ? '\n' : '\n\n'
    const opening =
      statementType === 'return'
        ? 'function example() {'
        : 'while (condition) {'

    comparisonFixtures.push(
      {
        code: `${opening}\nprevious();${separator}${statementType};\n}`,
        options: [{blankLine, prev: '*', next: statementType}],
      },
      {
        code: `${opening}\n${statementType};${separator}next();\n}`,
        options: [{blankLine, prev: statementType, next: '*'}],
      },
    )
  }
}

comparisonFixtures.push(
  {
    code: `with (value) {}
next();`,
    options: [{blankLine: 'always', prev: 'with', next: '*'}],
    sourceType: 'script',
  },
  ...['case', 'default'].map(statementType => ({
    code: `switch (value) {
  case 1:
    break;
  default:
    break;
}`,
    options: [{blankLine: 'always' as const, prev: '*', next: statementType}],
  })),
)

const eslint = new Linter()
const comparisonCases = comparisonFixtures.map(fixture => {
  const sourceType = fixture.sourceType ?? 'module'
  const configuration: Linter.Config[] = [
    {
      languageOptions: {ecmaVersion: 2022, sourceType},
      rules: {
        'padding-line-between-statements': ['error', ...fixture.options],
      },
    },
  ]
  const messages = eslint.verify(fixture.code, configuration)

  if (messages.some(message => message.fatal)) {
    throw new Error(`Invalid ESLint comparison fixture: ${fixture.code}`)
  }

  const fixed = eslint.verifyAndFix(fixture.code, configuration)

  return {
    code: fixture.code,
    options: fixture.options,
    languageOptions: {
      sourceType,
      parserOptions: {
        lang: 'js' as const,
        ecmaFeatures: {jsx: false},
      },
    },
    errors: messages.map(message => ({
      message: message.message,
      line: message.line,
      column: message.column - 1,
    })),
    output: fixed.fixed ? fixed.output : null,
  }
})

ruleTester.run('padding-line-between-statements ESLint parity', rule, {
  valid: comparisonCases
    .filter(testCase => testCase.errors.length === 0)
    .map(({errors: _errors, output: _output, ...testCase}) => testCase),
  invalid: comparisonCases.filter(testCase => testCase.errors.length > 0),
})
