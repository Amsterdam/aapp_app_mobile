import type {ESTree} from '@oxlint/plugins'
import {createRule} from './utils/createRule.mts'

const messages = {
  todoCommentRequiresTicket:
    'Comments containing TODO must also include a ticket number in the form AM-123 or am-123.',
}

const todoMarker = 'TODO'
const ticketPattern = /\bam-\d+\b/i

const hasTodoWithoutTicket = (comment: ESTree.Comment) => {
  const commentText = comment.value.trim()

  return commentText.includes(todoMarker) && !ticketPattern.test(commentText)
}

export const rule = createRule({
  name: 'todo-comment-requires-ticket',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require TODO comments to include a ticket number in the form AM-123 or am-123',
    },
    schema: [],
    messages,
    defaultOptions: [],
  },
  create: context => ({
    Program: () => {
      for (const comment of context.sourceCode.getAllComments()) {
        if (!hasTodoWithoutTicket(comment)) {
          continue
        }

        context.report({
          loc: comment.loc,
          messageId: 'todoCommentRequiresTicket',
        })
      }
    },
  }),
})
