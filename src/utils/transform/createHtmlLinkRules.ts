import {
  type Document,
  Element,
  isDomText,
  type NodeWithChildren,
  Text,
} from '@native-html/render'
import type {InlineLinkProps} from '@/components/ui/text/InlineLink'

export type HtmlLinkRule = {
  /**
   * A regex pattern to match text, including the visible text of existing anchors.
   */
  find: RegExp
  /**
   * A callback that will be called when the matched link is pressed
   */
  onPress: () => void
  /**
   * And optional string replacement for the original matched pattern
   */
  replace?: string
  /**
   * The variant of the InlineLink that is rendered
   */
  variant: InlineLinkProps['variant']
}

export const SKIPPED_TAGS = new Set([
  'head',
  'script',
  'style',
  'textarea',
  'title',
])

const getTextContent = (element: Element): string =>
  element.children
    .map(child => {
      if (isDomText(child)) {
        return child.data
      }

      return child instanceof Element ? getTextContent(child) : ''
    })
    .join('')

const hasNonTextContent = (element: Element): boolean =>
  element.children.some(
    child =>
      !isDomText(child) &&
      (!(child instanceof Element) ||
        child.children.length === 0 ||
        hasNonTextContent(child)),
  )

const findMatches = (text: string, pattern: RegExp) =>
  text.matchAll(
    new RegExp(
      pattern.source,
      pattern.global ? pattern.flags : `${pattern.flags}g`,
    ),
  )

/**
 * Turns matching text into links, unwrapping existing anchors when their label
 * matches. Unmatched label text becomes plain text; only matches become links.
 * Anchors without matches or with non-text content remain unchanged.
 * Pass `onDocument` to the HTML renderer and use `getLinkRule` to retrieve a
 * generated link's rule when handling its press.
 */
export const createHtmlLinkRules = (
  rules: ReadonlyArray<HtmlLinkRule> = [],
): {
  /**
   * Get the link rule associated with the provided element
   */
  getLinkRule: (element: Element | null) => HtmlLinkRule | undefined
  /**
   * Walks through the HTML document and applies the link rules to its text.
   * When text matches a rule, the surrounding code splits it into normal text and a link element.
   */
  onDocument: (document: Document) => void
} => {
  const linkRulesByElement = new WeakMap<Element, HtmlLinkRule>()

  // Splits a Text into ChildNodes, separating targeted patterns from regular Text entries based on the provided rule.
  const splitText = (text: Text, rule: HtmlLinkRule) => {
    const children: NodeWithChildren['children'] = []
    const matches = findMatches(text.data, rule.find)
    let offset = 0 // Keeps track of location of match in text

    // Loop over matches in text
    for (const match of matches) {
      if (!match[0]) {
        // Do nothing if value is empty
        continue
      }

      if (match.index > offset) {
        children.push(new Text(text.data.slice(offset, match.index))) // Add whatever comes before the first match
      }

      const {replace} = rule

      const label = new Text(replace ?? match[0]) // The text node is build using the matched pattern OR an optional replacement string
      const anchor = new Element('a', {}, [label]) // An anchor element is defined with label as child

      label.parent = anchor // The label is attached to an anchor element
      linkRulesByElement.set(anchor, rule) // Add to collection and connect Element to rule
      children.push(anchor) // Add to Array of ChildNodes
      offset = match.index + match[0].length

      if (!rule.find.global) {
        // If no global flag provided, stop after first match
        break
      }
    }

    if (!children.length) {
      // If no matches, we simply return the original Text as single entry
      return [text]
    }

    if (offset < text.data.length) {
      children.push(new Text(text.data.slice(offset))) // Add whatever comes after the last match
    }

    return children
  }

  const applyRules = (text: Text) =>
    rules.reduce<NodeWithChildren['children']>(
      (children, rule) =>
        children.flatMap(node =>
          isDomText(node) ? splitText(node, rule) : [node],
        ),
      [text],
    )

  // Walks through the HTML document and applies the link rules to its text.
  // When text matches a rule, the surrounding code splits it into normal text and a link element.
  const visit = (parent: Document | Element) => {
    parent.children = parent.children.flatMap(child => {
      if (isDomText(child)) {
        return applyRules(child)
      }

      if (child instanceof Element && child.name === 'a') {
        if (hasNonTextContent(child)) {
          return [child]
        }

        const children = applyRules(new Text(getTextContent(child)))

        return children.some(node => node instanceof Element)
          ? children
          : [child]
      }

      if (child instanceof Element && !SKIPPED_TAGS.has(child.name)) {
        visit(child)
      }

      return [child]
    })

    // Update each child’s parent and previous/next sibling references,
    // keeping the document tree consistent after nodes have been added or split.
    parent.children.forEach((child, index, children) => {
      child.parent = parent
      child.prev = children[index - 1] ?? null
      child.next = children[index + 1] ?? null
    })
  }

  return {
    getLinkRule: (element: Element | null) =>
      element ? linkRulesByElement.get(element) : undefined,
    onDocument: (document: Document) => {
      if (rules.length) {
        visit(document)
      }
    },
  }
}
