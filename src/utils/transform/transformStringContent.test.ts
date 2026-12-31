import {transformStringContent} from '@/utils/transform/transformStringContent'

describe('transformStringContent', () => {
  test('returns content unchanged when no rules are provided', () => {
    expect(transformStringContent('Amsterdam')).toBe('Amsterdam')
    expect(transformStringContent('Amsterdam', [])).toBe('Amsterdam')
  })

  test('applies a matching rule', () => {
    expect(
      transformStringContent('Amsterdam is a city', [
        {find: /city/, replace: 'capital'},
      ]),
    ).toBe('Amsterdam is a capital')
  })

  test('applies rules in order', () => {
    expect(
      transformStringContent('Amsterdam', [
        {find: /Amsterdam/, replace: 'The Netherlands'},
        {find: /The Netherlands/, replace: 'Netherlands'},
      ]),
    ).toBe('Netherlands')
  })

  test('supports global regular expressions and capture groups', () => {
    expect(
      transformStringContent('one two', [{find: /(\w+)/g, replace: '[$1]'}]),
    ).toBe('[one] [two]')
  })

  test('leaves content unchanged when a rule does not match', () => {
    expect(
      transformStringContent('Amsterdam', [
        {find: /Rotterdam/, replace: 'Utrecht'},
      ]),
    ).toBe('Amsterdam')
  })

  test('supports empty content', () => {
    expect(
      transformStringContent('', [{find: /Amsterdam/, replace: 'Rotterdam'}]),
    ).toBe('')
  })

  test('uses an empty rule list when transformRules is undefined', () => {
    expect(transformStringContent('Amsterdam', undefined)).toBe('Amsterdam')
  })

  test.each([
    [null, null],
    [undefined, undefined],
  ])(
    'returns nullish content unchanged when no rules are provided',
    (content, expectedContent) => {
      expect(transformStringContent(content as unknown as string, [])).toBe(
        expectedContent,
      )
    },
  )

  test.each([null, undefined])(
    'throws when content is %s and rules are provided',
    content => {
      expect(() =>
        transformStringContent(content as unknown as string, [
          {find: /Amsterdam/, replace: 'Rotterdam'},
        ]),
      ).toThrow('replace')
    },
  )

  test('throws when transformRules is null', () => {
    expect(() =>
      transformStringContent('Amsterdam', null as unknown as []),
    ).toThrow('reduce')
  })

  test.each([
    [null, 'null'],
    [undefined, 'undefined'],
  ])('coerces a nullish find value to "%s"', (find, expectedContent) => {
    expect(
      transformStringContent(`The ${expectedContent} value`, [
        {find: find as unknown as RegExp, replace: 'matching'},
      ]),
    ).toBe('The matching value')
  })

  test.each([
    [null, 'null'],
    [undefined, 'undefined'],
  ])(
    'coerces a nullish replace value to "%s"',
    (replace, expectedReplacement) => {
      expect(
        transformStringContent('The matching value', [
          {find: /matching/, replace: replace as unknown as string},
        ]),
      ).toBe(`The ${expectedReplacement} value`)
    },
  )
})
