import RenderHTML, {
  type CustomBlockRenderer,
  type CustomMixedRenderer,
  type CustomTagRendererRecord,
  type Element,
  type MixedStyleDeclaration,
  type RenderersProps,
  type TNode,
  type TRenderEngineConfig,
  TNodeRenderer,
  useInternalRenderer,
  useRendererProps,
} from '@native-html/render'
import {useCallback, useMemo, useState} from 'react'
import {
  LayoutChangeEvent,
  Platform,
  ScaledSize,
  StyleSheet,
  Text,
  TextStyle,
  View,
  type ViewProps,
} from 'react-native'
import {HideFromAccessibility} from '@/components/features/accessibility/HideFromAccessibility'
import {Box} from '@/components/ui/containers/Box'
import {Column} from '@/components/ui/layout/Column'
import {Row} from '@/components/ui/layout/Row'
import {LazyImage} from '@/components/ui/media/LazyImage'
import {AccessibleText} from '@/components/ui/text/AccessibleText'
import {InlineLink} from '@/components/ui/text/InlineLink'
import {ListItemMarker} from '@/components/ui/text/list/ListItemMarker'
import {OrderedListItemMarker} from '@/components/ui/text/list/OrderedListItemMarker'
import type {TestProps} from '@/components/ui/types'
import {useOpenUrl} from '@/hooks/linking/useOpenUrl'
import {useDeviceContext} from '@/hooks/useDeviceContext'
import {useDynamicImageAspectRatio} from '@/hooks/useDynamicImageAspectRatio'
import {Theme} from '@/themes/themes'
import {TextTokens} from '@/themes/tokens/text'
import {useThemable} from '@/themes/useThemable'
import {getTNodeAccessibleLabel} from '@/utils/accessibility/getTNodeAccessibleLabel'
import {
  createHtmlLinkRules,
  type HtmlLinkRule,
} from '@/utils/transform/createHtmlLinkRules'
import {
  transformStringContent,
  type TransformRule,
} from '@/utils/transform/transformStringContent'

type Props = {
  content: string | undefined
  isIntro?: boolean
  /**
   * Add link rules to provide custom link handling of provided patterns.
   * Existing anchors are matched by visible text, not their URL. Matching
   * anchors are unwrapped into plain text and links around only the matches
   * (or their replacements). Unmatched anchors and anchors with non-text
   * content remain unchanged.
   * @example This example creates an InlineLink for each occurrence of `Marnixstraat`.
   * ```ts
   * {
   *   find: /Marnixstraat/gi,
   *   onPress: () => handlePress(),
   *   variant: 'internal',
   * }
   * ```
   */
  linkRules?: readonly HtmlLinkRule[]
  /**
   * Transforms a given pattern into a given replacement. **Not to be used in combination with linkRules (for overlapping matches)**
   */
  transformRules?: readonly TransformRule[]
} & TestProps

type HtmlRenderersProps = RenderersProps & {
  anchor: {
    // Get a rule associated with a provided link element
    getLinkRule: ReturnType<typeof createHtmlLinkRules>['getLinkRule']
    openUrl: ReturnType<typeof useOpenUrl>
  }
}

const CAPTION_TAGS = new Set(['figcaption', 'cite', 'sub', 'sup'])

/**
 * Convert a parent <p> tag into a <figure> tag if its children contains an <img> tag.
 * Converts all non <img> children into <figcaption>
 * @param element
 * @returns
 */
const convertParagraphToFigure = (element: Element) => {
  if (
    element.tagName === 'p' &&
    element.children.some(
      child => 'tagName' in child && child.tagName === 'img',
    )
  ) {
    element.tagName = 'figure'

    element.children.forEach(child => {
      if ('tagName' in child && CAPTION_TAGS.has(child.tagName || ''))
        child.tagName = 'figcaption'
    })
  }

  return element
}

/**
 * Returns all parent tag names as an array
 * @param tnode
 * @returns
 */
const getParentTags = (tnode: TNode) => {
  const tags: string[] = []
  let parent = tnode.parent

  while (parent && 'tagName' in parent && typeof parent.tagName === 'string') {
    tags.push(parent.tagName)

    parent = parent.parent
  }

  return tags
}

const classesStyles: TRenderEngineConfig['classesStyles'] = {
  'css-text-align-right': {
    textAlign: 'right',
  },
}

/**
 * Renders HTML content, applying the typographic design.
 */
export const HtmlContent = ({
  content,
  isIntro,
  transformRules,
  linkRules,
}: Props) => {
  const [contentWidth, setContentWidth] = useState<number>(0)
  const baseStyle = useThemable(createBaseStyle)
  const styles = useThemable(createStyles(isIntro))
  const systemFonts = useThemable(createFontList)
  const openUrl = useOpenUrl()

  const onLayoutChange = useCallback((event: LayoutChangeEvent) => {
    setContentWidth(event.nativeEvent.layout.width)
  }, [])

  const {getLinkRule, onDocument} = useMemo(
    () => createHtmlLinkRules(linkRules),
    [linkRules],
  )
  const domVisitors = useMemo(
    () => ({onDocument, onElement: convertParagraphToFigure}),
    [onDocument],
  )
  const rendererProperties = useMemo<Partial<HtmlRenderersProps>>(
    () => ({
      img: {enableExperimentalPercentWidth: true},
      anchor: {getLinkRule, openUrl},
    }),
    [getLinkRule, openUrl],
  )

  const html = useMemo(() => {
    if (!content) {
      return
    }

    const transformedContent = transformStringContent(content, transformRules)

    return transformedContent
  }, [content, transformRules])

  const tagsStyles: Record<string, MixedStyleDeclaration> = useMemo(
    () => ({
      b: styles.boldText,
      blockquote: {
        ...styles.boldText,
        ...styles.titleLevel4,
        ...styles.spaceAround,
      },
      h1: {...styles.boldText, ...styles.titleLevel1, ...styles.titleMargins},
      h2: {...styles.boldText, ...styles.titleLevel2, ...styles.titleMargins},
      h3: {...styles.boldText, ...styles.titleLevel3, ...styles.titleMargins},
      h4: {...styles.boldText, ...styles.titleLevel4, ...styles.titleMargins},
      h5: {...styles.boldText, ...styles.titleLevel5, ...styles.titleMargins},
      h6: {...styles.boldText, ...styles.titleLevel6, ...styles.titleMargins},
      img: styles.margins,
      li: {...styles.paragraph},
      ol: {...styles.paragraph, ...styles.margins},
      p: {...styles.paragraph, ...styles.margins},
      strong: styles.boldText,
      ul: styles.margins,
      figcaption: {...styles.small, ...styles.captionMargins},
      sup: {...styles.small, ...styles.supMargins},
    }),
    [styles],
  )

  if (!html) {
    return null
  }

  return (
    <View onLayout={onLayoutChange}>
      <RenderHTML
        baseStyle={baseStyle}
        classesStyles={classesStyles}
        contentWidth={contentWidth}
        domVisitors={domVisitors}
        renderers={renderers}
        renderersProps={rendererProperties}
        source={{
          html,
        }}
        systemFonts={systemFonts}
        tagsStyles={tagsStyles}
      />
    </View>
  )
}

const getFontSize = (text: TextTokens, isIntro = false) =>
  isIntro ? text.fontSize.intro : text.fontSize.body

const getLineHeight = (text: TextTokens, isIntro = false) =>
  isIntro ? text.lineHeight.intro : text.lineHeight.body

const createBaseStyle = ({color, text}: Theme) => ({
  color: color.text.default,
  fontFamily: text.fontFamily.regular,
  fontSize: getFontSize(text),
  lineHeight: getLineHeight(text),
})

const createStyles: (
  isIntro: Props['isIntro'],
) => (theme: Theme) => Record<string, MixedStyleDeclaration> =
  isIntro =>
  ({size, text, color}: Theme) => {
    const lineHeight = getLineHeight(text, isIntro)

    // By default, Android sets this to `bold` – which breaks the font family.
    const platformDependentFontWeight: TextStyle['fontWeight'] =
      Platform.OS === 'android' ? 'normal' : undefined

    return {
      margins: {
        marginTop: 0,
        marginBottom: lineHeight,
      },
      small: {
        fontSize: text.fontSize.small,
        lineHeight: text.lineHeight.small,
        color: color.text.secondary,
      },
      paragraph: {
        fontSize: getFontSize(text, isIntro),
        lineHeight,
      },
      boldText: {
        fontFamily: text.fontFamily.bold,
        fontWeight: platformDependentFontWeight,
      },
      spaceAround: {
        margin: size.spacing.md,
      },
      titleLevel1: {
        fontSize: text.fontSize.h1,
        lineHeight: text.lineHeight.h1,
      },
      titleLevel2: {
        fontSize: text.fontSize.h2,
        lineHeight: text.lineHeight.h2,
      },
      titleLevel3: {
        fontSize: text.fontSize.h3,
        lineHeight: text.lineHeight.h3,
      },
      titleLevel4: {
        fontSize: text.fontSize.h4,
        lineHeight: text.lineHeight.h4,
      },
      titleLevel5: {
        fontSize: text.fontSize.h5,
        lineHeight: text.lineHeight.h5,
      },
      titleLevel6: {
        fontSize: text.fontSize.h5,
        lineHeight: text.lineHeight.h5,
      },
      titleMargins: {
        marginTop: 0,
        marginBottom: lineHeight / 2,
      },
      captionMargins: {
        marginBottom: lineHeight,
      },
      supMargins: {
        marginTop: -size.spacing.md,
      },
      imgWithCaptionMargins: {
        marginBottom: size.spacing.sm,
      },
    }
  }

const createFontList = ({text}: Theme): string[] => [
  text.fontFamily.bold,
  text.fontFamily.regular,
]

// A list only renders its children, without the bullet point or number and any spacing.
const ListRenderer: CustomBlockRenderer = ({
  TNodeChildrenRenderer,
  ...props
}) => (
  <Box
    accessible={false}
    insetBottom="lg">
    <TNodeChildrenRenderer {...props} />
  </Box>
)

const createLiMarkerStyles = (fontScale: ScaledSize['fontScale']) =>
  StyleSheet.create({
    marker: {
      paddingTop: 2 * fontScale, // Adjusts for spacing in probably the library’s internal custom renderer.
    },
  })

const LiMarker = () => {
  const {fontScale} = useDeviceContext()
  const styles = createLiMarkerStyles(fontScale)

  return (
    <ListItemMarker
      additionalStyles={styles.marker}
      marker="square"
      testID="ListItemMarker"
    />
  )
}

// A list item in an unordered list renders the correct bullet point encoded in the font.
// The `Column` with the `flex` prop allows the list item children to shrink and fit the row.
const LiRenderer: CustomBlockRenderer = props => {
  const {TNodeChildrenRenderer, tnode, style} = props

  if (tnode.parent?.tagName === 'ul') {
    return (
      <Row>
        <LiMarker />
        <Column flex={1}>
          {tnode.children.map((child, index) => {
            if (child.tagName === 'a') {
              return (
                <TNodeRenderer
                  {...props}
                  key={child.nodeIndex}
                  renderIndex={index}
                  renderLength={tnode.children.length}
                  tnode={child}
                />
              )
            }

            if (child.tagName) {
              return (
                <TNodeChildrenRenderer
                  {...props}
                  key={child.nodeIndex}
                  tnode={child}
                />
              )
            }

            const hasLinks = child.children.some(
              nestedChild => nestedChild.tagName === 'a',
            )

            return (
              <AccessibleText
                accessibilityLabel={getTNodeAccessibleLabel(child)}
                accessible={!hasLinks}
                key={child.nodeIndex}
                style={style}>
                <HideFromAccessibility
                  Element={Text}
                  hide={!hasLinks}>
                  <TNodeChildrenRenderer
                    {...props}
                    tnode={child}
                  />
                </HideFromAccessibility>
              </AccessibleText>
            )
          })}
        </Column>
      </Row>
    )
  }

  return (
    <Row gutter="xs">
      <OrderedListItemMarker
        number={tnode.nodeIndex + 1}
        testID="OrderedListItemMarker"
      />
      <Column flex={1}>
        <AccessibleText
          accessibilityLabel={getTNodeAccessibleLabel(tnode)}
          style={style}>
          <TNodeChildrenRenderer {...props} />
        </AccessibleText>
      </Column>
    </Row>
  )
}

const ARenderer: CustomMixedRenderer = props => {
  const {tnode, TDefaultRenderer, TNodeChildrenRenderer} = props
  const {href} = tnode.attributes
  const {getLinkRule, openUrl} = useRendererProps<HtmlRenderersProps, 'anchor'>(
    'anchor',
  )
  const linkRule = getLinkRule(tnode.domNode)

  const onOpen = useCallback(() => {
    if (linkRule) {
      linkRule.onPress()
    } else {
      openUrl(href)
    }
  }, [href, linkRule, openUrl])

  const parentTags = getParentTags(tnode)
  const isInCaption = parentTags.some(tag => CAPTION_TAGS.has(tag))

  if (!linkRule && !href) {
    return <TDefaultRenderer {...props} />
  }

  return (
    <InlineLink
      accessibilityActions={[
        {
          name: 'open',
          label: 'Open de link',
        },
      ]}
      accessibilityLabel={getTNodeAccessibleLabel(tnode)}
      accessibilityRole="link"
      isInline
      onAccessibilityAction={event => {
        if (event.nativeEvent.actionName === 'open') {
          onOpen()
        }
      }}
      onPress={onOpen}
      phraseVariant={isInCaption ? 'small' : 'body'}
      screenReaderFocusable={true}
      testID="HtmlRendererAInlineLink"
      variant={linkRule?.variant ?? 'external'}>
      <TNodeChildrenRenderer {...props} />
    </InlineLink>
  )
}

const ImgRenderer: CustomMixedRenderer = props => {
  const {rendererProps} = useInternalRenderer('img', props)
  const captionNode =
    props.tnode.children.find(child =>
      CAPTION_TAGS.has(child?.tagName || ''),
    ) ??
    props.tnode.parent?.children.find(child =>
      CAPTION_TAGS.has(child?.tagName || ''),
    )

  const styles = useThemable(createStyles(false))
  const {alt, source, style} = rendererProps
  const aspectRatio = useDynamicImageAspectRatio(source.uri)

  const combinedStyle = captionNode
    ? ([style, styles.imgWithCaptionMargins] as ViewProps['style'])
    : style

  return (
    <View style={combinedStyle}>
      <LazyImage
        accessibilityLabel={alt}
        aspectRatio={aspectRatio}
        openInImageViewer
        source={source}
        testID="HtmlRendererImage"
      />
    </View>
  )
}

const PRenderer: CustomMixedRenderer = props => {
  const {TNodeChildrenRenderer, tnode, style} = props

  return (
    <View
      accessibilityLabel={getTNodeAccessibleLabel(tnode)}
      accessible={Platform.OS !== 'ios'}
      style={style}>
      <TNodeChildrenRenderer {...props} />
    </View>
  )
}

const renderers: CustomTagRendererRecord = {
  a: ARenderer,
  li: LiRenderer,
  ul: ListRenderer,
  ol: ListRenderer,
  img: ImgRenderer,
  p: PRenderer,
  figcaption: PRenderer,
}
