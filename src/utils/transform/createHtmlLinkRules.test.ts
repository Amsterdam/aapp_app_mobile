import {Document, Element, Text} from 'domhandler'
import {
  type HtmlLinkRule,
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

    expect(() => onDocument(new Document([]))).toThrow()
  })

  test.each([null, undefined])('throws when a rule find value is %s', find => {
    const rule = createRule({find: find as unknown as RegExp})
    const document = new Document([new Text('Visit Amsterdam.')])
    const {onDocument} = createHtmlLinkRules([rule])

    expect(() => onDocument(document)).toThrow()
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

  test('does not transform text inside skipped tags', () => {
    const anchor = new Element('a', {}, [new Text('Amsterdam')])
    const script = new Element('script', {}, [new Text('Amsterdam')])
    const paragraph = new Element('p', {}, [new Text('Amsterdam')])
    const document = new Document([anchor, script, paragraph])
    const {onDocument} = createHtmlLinkRules([createRule()])

    onDocument(document)

    expect(anchor.children[0]).toBeInstanceOf(Text)
    expect(script.children[0]).toBeInstanceOf(Text)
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
