import {Document, Element, Text} from 'domhandler'
import {
  type HtmlLinkRule,
  SKIPPED_TAGS,
  createHtmlLinkRules,
} from '@/utils/transform/createHtmlLinkRules'

jest.mock('@native-html/render', () => {
  const {
    Element: elementConstructor,
    Text: textConstructor,
    isText: isTextNode,
  } = jest.requireActual<typeof import('domhandler')>('domhandler')

  return {
    Element: elementConstructor,
    Text: textConstructor,
    isDomText: isTextNode,
  }
})

const createRule = (overrides: Partial<HtmlLinkRule> = {}): HtmlLinkRule => ({
  find: /Amsterdam/,
  onPress: jest.fn(),
  variant: 'internal',
  ...overrides,
})

describe('createHtmlLinkRules', () => {
  test('splits matching text into an anchor and returns its rule', () => {
    const rule = createRule({replace: 'the city'})
    const document = new Document([new Text('Visit Amsterdam today.')])
    const {getLinkRule, onDocument} = createHtmlLinkRules([rule])

    onDocument(document)

    expect(document.children).toHaveLength(3)
    expect((document.children[0] as Text).data).toBe('Visit ')

    const anchor = document.children[1] as Element

    expect(anchor).toBeInstanceOf(Element)
    expect(anchor.name).toBe('a')
    expect((anchor.children[0] as Text).data).toBe('the city')
    expect(getLinkRule(anchor)).toBe(rule)
    expect((document.children[2] as Text).data).toBe(' today.')
  })

  test('uses an empty rule list when rules are undefined', () => {
    const textNode = new Text('Visit Amsterdam today.')
    const document = new Document([textNode])
    const {getLinkRule, onDocument} = createHtmlLinkRules(undefined)

    onDocument(document)

    expect(document.children).toEqual([textNode])
    expect(getLinkRule(null)).toBeUndefined()
    expect(getLinkRule(new Element('a', {}))).toBeUndefined()
    expect(getLinkRule(undefined as unknown as Element)).toBeUndefined()
  })

  test('throws when rules are null', () => {
    const {onDocument} = createHtmlLinkRules(
      null as unknown as ReadonlyArray<HtmlLinkRule>,
    )

    expect(() => onDocument(new Document([]))).toThrow('length')
  })

  test.each([null, undefined])('throws when a rule find value is %s', find => {
    const rule = createRule({find: find as unknown as RegExp})
    const document = new Document([new Text('Visit Amsterdam.')])
    const {onDocument} = createHtmlLinkRules([rule])

    expect(() => onDocument(document)).toThrow('source')
  })

  test('Allows replacing matched text with an empty string', () => {
    const rule = createRule({replace: ''})
    const document = new Document([new Text('Visit Amsterdam.')])

    const {onDocument} = createHtmlLinkRules([rule])

    onDocument(document)

    const anchor = document.children[1] as Element

    expect((anchor.children[0] as Text).data).toBe('')
  })

  test.each([null, undefined])(
    'uses the matched text when replace is %s',
    replace => {
      const rule = createRule({replace: replace as string | undefined})
      const document = new Document([new Text('Visit Amsterdam.')])
      const {onDocument} = createHtmlLinkRules([rule])

      onDocument(document)

      const anchor = document.children[1] as Element

      expect((anchor.children[0] as Text).data).toBe('Amsterdam')
    },
  )

  test.each([null, undefined])(
    'accepts a nullish onPress and variant value',
    nullishValue => {
      const rule = createRule({
        onPress: nullishValue as unknown as () => void,
        variant: nullishValue as unknown as HtmlLinkRule['variant'],
      })
      const document = new Document([new Text('Visit Amsterdam.')])
      const {getLinkRule, onDocument} = createHtmlLinkRules([rule])

      onDocument(document)

      expect(getLinkRule(document.children[1] as Element)).toBe(rule)
    },
  )

  test('links every match when the expression is global', () => {
    const rule = createRule({find: /Amsterdam/g})
    const document = new Document([new Text('Amsterdam and Amsterdam')])
    const {onDocument} = createHtmlLinkRules([rule])

    onDocument(document)

    expect(document.children).toHaveLength(3)

    expect(document.children[0]).toBeInstanceOf(Element)
    const anchor = document.children[0] as Element

    expect(anchor.name).toBe('a')
    expect(anchor.children[0]).toBeInstanceOf(Text)
    const anchorText = anchor.children[0] as Text

    expect(anchorText.data).toBe('Amsterdam')
    expect((document.children[1] as Text).data).toBe(' and ')
    expect(document.children[2]).toBeInstanceOf(Element)
  })

  test('links only the first match when the expression is not global', () => {
    const rule = createRule()
    const document = new Document([new Text('Amsterdam and Amsterdam')])
    const {onDocument} = createHtmlLinkRules([rule])

    onDocument(document)

    expect(document.children).toHaveLength(2)
    expect(document.children[0]).toBeInstanceOf(Element)
    expect((document.children[1] as Text).data).toBe(' and Amsterdam')
  })

  test('leaves text unchanged when there is no match', () => {
    const textNode = new Text('Visit Rotterdam.')
    const document = new Document([textNode])
    const {onDocument} = createHtmlLinkRules([createRule()])

    onDocument(document)

    expect(document.children).toEqual([textNode])
  })

  test('unwraps a matching anchor and links only the match, keeping surrounding text', () => {
    const rule = createRule()
    const firstRule = createRule({find: /Rotterdam/})
    const anchor = new Element('a', {href: 'https://amsterdam.nl'}, [
      new Text('Visit '),
      new Element('strong', {}, [new Text('Amsterdam')]),
      new Text(' today'),
    ])
    const before = new Text('Before ')
    const after = new Text(' after')
    const paragraph = new Element('p', {}, [before, anchor, after])
    const document = new Document([paragraph])
    const {getLinkRule, onDocument} = createHtmlLinkRules([
      firstRule,
      rule,
      createRule({replace: 'Not used'}),
    ])

    onDocument(document)

    expect(paragraph.children).toHaveLength(5)
    expect(paragraph.children[0]).toBe(before)
    expect((paragraph.children[1] as Text).data).toBe('Visit ')
    const generatedAnchor = paragraph.children[2] as Element

    expect(generatedAnchor.name).toBe('a')
    expect(generatedAnchor.attribs).toEqual({})
    expect(generatedAnchor.children).toHaveLength(1)
    expect(generatedAnchor.children[0]).toBeInstanceOf(Text)
    expect((generatedAnchor.children[0] as Text).data).toBe('Amsterdam')
    expect(getLinkRule(generatedAnchor)).toBe(rule)
    expect((paragraph.children[3] as Text).data).toBe(' today')
    expect(paragraph.children[4]).toBe(after)
    expect(paragraph.children).not.toContain(anchor)
    expect(getLinkRule(anchor)).toBeUndefined()
    paragraph.children.forEach((child, index, children) => {
      expect(child.parent).toBe(paragraph)
      expect(child.prev).toBe(children[index - 1] ?? null)
      expect(child.next).toBe(children[index + 1] ?? null)
    })
    expect(generatedAnchor.children[0].parent).toBe(generatedAnchor)
  })

  test.each(['the city', ''])(
    'replaces only the matched part of an anchor label with %j',
    replace => {
      const rule = createRule({replace})
      const anchor = new Element('a', {href: 'https://amsterdam.nl'}, [
        new Text('Visit '),
        new Element('strong', {}, [new Text('Amster')]),
        new Text('dam today'),
      ])
      const document = new Document([anchor])
      const {getLinkRule, onDocument} = createHtmlLinkRules([rule])

      onDocument(document)

      expect(document.children).toHaveLength(3)
      expect((document.children[0] as Text).data).toBe('Visit ')
      expect((document.children[2] as Text).data).toBe(' today')
      const generatedAnchor = document.children[1] as Element

      expect(getLinkRule(generatedAnchor)).toBe(rule)
      expect(generatedAnchor.children).toHaveLength(1)
      expect((generatedAnchor.children[0] as Text).data).toBe(replace)
      expect(generatedAnchor.children[0].parent).toBe(generatedAnchor)
      expect(generatedAnchor.children[0].prev).toBeNull()
      expect(generatedAnchor.children[0].next).toBeNull()
    },
  )

  test('preserves unmatched and empty anchors, even when their URL matches', () => {
    const anchor = new Element('a', {href: 'https://Amsterdam.nl'}, [
      new Text('Rotterdam'),
    ])
    const emptyAnchor = new Element('a', {})
    const document = new Document([anchor, emptyAnchor])
    const {getLinkRule, onDocument} = createHtmlLinkRules([createRule()])

    onDocument(document)

    expect(document.children).toEqual([anchor, emptyAnchor])
    expect((anchor.children[0] as Text).data).toBe('Rotterdam')
    expect(emptyAnchor.children).toEqual([])
    expect(getLinkRule(anchor)).toBeUndefined()
    expect(getLinkRule(emptyAnchor)).toBeUndefined()
  })

  test('preserves matching anchors that contain non-text content', () => {
    const image = new Element('img', {src: 'image.jpg'})
    const anchor = new Element('a', {href: 'https://amsterdam.nl'}, [
      image,
      new Text('Amsterdam'),
    ])
    const document = new Document([anchor])
    const {getLinkRule, onDocument} = createHtmlLinkRules([createRule()])

    onDocument(document)

    expect(document.children).toEqual([anchor])
    expect(anchor.children).toEqual([image, expect.any(Text)])
    expect(getLinkRule(anchor)).toBeUndefined()
  })

  test('matches repeated anchors without mutating regex state', () => {
    const rule = createRule({find: /Amsterdam/gi})
    const anchors = [
      new Element('a', {}, [new Text('Amsterdam')]),
      new Element('a', {}, [new Text('AMSTERDAM')]),
    ]
    const document = new Document(anchors)
    const {getLinkRule, onDocument} = createHtmlLinkRules([rule])

    rule.find.lastIndex = 5
    onDocument(document)

    expect(
      document.children.map(child => getLinkRule(child as Element)),
    ).toEqual([rule, rule])
    expect(rule.find.lastIndex).toBe(5)
  })

  test.each([
    {find: /Amsterdam/g, expectedLabels: ['Amsterdam', 'Amsterdam']},
    {find: /Amsterdam/, expectedLabels: ['Amsterdam']},
  ])('respects regex flags inside anchors: $find', ({find, expectedLabels}) => {
    const rule = createRule({find})
    const anchor = new Element('a', {}, [new Text('Amsterdam and Amsterdam')])
    const document = new Document([anchor])
    const {getLinkRule, onDocument} = createHtmlLinkRules([rule])

    onDocument(document)

    const generatedAnchors = document.children.filter(
      child => child instanceof Element,
    )

    expect(
      generatedAnchors.map(child => (child.children[0] as Text).data),
    ).toEqual(expectedLabels)
    generatedAnchors.forEach(child => {
      expect(getLinkRule(child)).toBe(rule)
      expect(child.children[0]).toBeInstanceOf(Text)
    })
    expect((document.children[1] as Text).data).toBe(
      find.global ? ' and ' : ' and Amsterdam',
    )
  })

  test('applies different rules to separate matches in the same anchor', () => {
    const firstRule = createRule()
    const secondRule = createRule({
      find: /Rotterdam/,
      replace: 'the other city',
    })
    const anchor = new Element('a', {}, [new Text('Amsterdam and Rotterdam')])
    const document = new Document([anchor])
    const {getLinkRule, onDocument} = createHtmlLinkRules([
      firstRule,
      secondRule,
    ])

    onDocument(document)

    expect(document.children).toHaveLength(3)
    const firstAnchor = document.children[0] as Element
    const secondAnchor = document.children[2] as Element

    expect(getLinkRule(firstAnchor)).toBe(firstRule)
    expect((firstAnchor.children[0] as Text).data).toBe('Amsterdam')
    expect((document.children[1] as Text).data).toBe(' and ')
    expect(getLinkRule(secondAnchor)).toBe(secondRule)
    expect((secondAnchor.children[0] as Text).data).toBe('the other city')
  })

  test('does not intercept anchors for empty regex matches', () => {
    const anchor = new Element('a', {}, [new Text('Amsterdam')])
    const {getLinkRule, onDocument} = createHtmlLinkRules([
      createRule({find: /^/g}),
    ])

    onDocument(new Document([anchor]))

    expect(getLinkRule(anchor)).toBeUndefined()
  })

  test('does not transform text inside skipped tags', () => {
    const skippedElements = [...SKIPPED_TAGS].map(
      tag => new Element(tag, {}, [new Text('Amsterdam')]),
    )
    const paragraph = new Element('p', {}, [new Text('Amsterdam')])

    const document = new Document([...skippedElements, paragraph])
    const {onDocument} = createHtmlLinkRules([createRule()])

    onDocument(document)

    skippedElements.forEach(element =>
      expect(element.children[0]).toBeInstanceOf(Text),
    )
    expect(paragraph.children[0]).toBeInstanceOf(Element)
  })

  test('does not create links for empty regex matches', () => {
    const textNode = new Text('Amsterdam')
    const document = new Document([textNode])
    const {onDocument} = createHtmlLinkRules([createRule({find: /^/g})])

    onDocument(document)

    expect(document.children).toEqual([textNode])
  })
})
