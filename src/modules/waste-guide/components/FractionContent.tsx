import {memo, useMemo} from 'react'
import {HtmlContent} from '@/components/ui/text/HtmlContent'
import {Phrase} from '@/components/ui/text/Phrase'
import type {TestProps} from '@/components/ui/types'
import {useNavigation} from '@/hooks/navigation/useNavigation'
import {WasteGuideRouteName} from '@/modules/waste-guide/routes'
import type {HtmlLinkRule} from '@/utils/transform/createHtmlLinkRules'

type Props = {
  content: string | null
} & TestProps

const containsHtml = (content: string) => content.includes('<')

export const FractionContent = memo(({content, testID}: Props) => {
  const navigation = useNavigation()

  const linkRules = useMemo<HtmlLinkRule[]>(
    () => [
      {
        find: /\bRecyclepunt\b/gi,
        onPress: () => {
          navigation.navigate(WasteGuideRouteName.wasteGuideRecyclePoints)
        },
        variant: 'internal',
        replace: 'Recyclepunt', // Capitalize
      },
    ],
    [navigation],
  )

  if (!content) {
    return null
  }

  if (containsHtml(content)) {
    return (
      <HtmlContent
        content={content}
        linkRules={linkRules}
        testID={testID}
      />
    )
  }

  return <Phrase testID={testID}>{content}</Phrase>
})
