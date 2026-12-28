const MAX_OUTPUT_LENGTH = 60_000

const readRecord = (value: unknown): Record<string, unknown> => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Expected a JSON object in the generated diagrams.')
  }

  return value as Record<string, unknown>
}

const readArray = (value: unknown, maximum: number): unknown[] => {
  if (!Array.isArray(value) || value.length > maximum) {
    throw new Error(`Expected an array with at most ${maximum} items.`)
  }

  return value
}

const readText = (value: unknown, maximum: number): string => {
  if (typeof value !== 'string' || value.length > maximum) {
    throw new Error(
      `Expected generated text with at most ${maximum} characters.`,
    )
  }

  return value.replace(/\s/g, ' ')
}

const escapeMermaid = (text: string): string =>
  text.replace(
    /[^a-zA-Z0-9 .,?:/_-]/g,
    character => `#${character.charCodeAt(0)};`,
  )

const escapeMarkdown = (text: string): string =>
  text.replace(
    /[&<>"'`@\\[\]()*_~#!|]/g,
    character => `&#${character.charCodeAt(0)};`,
  )

const readRequiredLabel = (value: unknown): string => {
  const label = readText(value, 160)

  if (!label.trim()) {
    throw new Error('Diagram participants and states need non-empty labels.')
  }

  return escapeMermaid(label)
}

const addIdentifier = (
  identifiers: Map<string, string>,
  value: unknown,
  prefix: string,
): string => {
  const identifier = readText(value, 80)

  if (!identifier.trim() || identifiers.has(identifier)) {
    throw new Error('Diagram IDs must be non-empty and unique.')
  }

  const generatedIdentifier = `${prefix}${identifiers.size}`

  identifiers.set(identifier, generatedIdentifier)

  return generatedIdentifier
}

const resolveIdentifier = (
  identifiers: Map<string, string>,
  value: unknown,
): string => {
  const identifier = identifiers.get(readText(value, 80))

  if (!identifier) {
    throw new Error('Diagram references must point to existing IDs.')
  }

  return identifier
}

const renderFlowchart = (diagram: Record<string, unknown>): string[] => {
  const nodes = readArray(diagram.nodes, 32)
  const edges = readArray(diagram.edges, 64)
  const identifiers = new Map<string, string>()
  const lines = ['flowchart TD']

  if (nodes.length === 0) {
    throw new Error('Each flow chart needs at least one node.')
  }

  nodes.forEach(nodeValue => {
    const node = readRecord(nodeValue)
    const label = escapeMermaid(readText(node.label, 160))
    const generatedIdentifier = addIdentifier(identifiers, node.id, 'node')

    switch (node.shape) {
      case 'process':
        lines.push(`  ${generatedIdentifier}["${label}"]`)
        break
      case 'decision':
        lines.push(`  ${generatedIdentifier}{"${label}"}`)
        break
      case 'terminal':
        lines.push(`  ${generatedIdentifier}(["${label}"])`)
        break
      default:
        throw new Error('Unsupported flow chart node shape.')
    }
  })

  edges.forEach(edgeValue => {
    const edge = readRecord(edgeValue)
    const source = resolveIdentifier(identifiers, edge.from)
    const target = resolveIdentifier(identifiers, edge.to)
    const label = escapeMermaid(readText(edge.label, 160))

    lines.push(
      label
        ? `  ${source} -->|"${label}"| ${target}`
        : `  ${source} --> ${target}`,
    )
  })

  return lines
}

const renderSequence = (diagram: Record<string, unknown>): string[] => {
  const participants = readArray(diagram.participants, 32)
  const messages = readArray(diagram.messages, 64)
  const identifiers = new Map<string, string>()
  const lines = ['sequenceDiagram']

  if (participants.length === 0 || messages.length === 0) {
    throw new Error('Each sequence diagram needs participants and messages.')
  }

  participants.forEach(participantValue => {
    const participant = readRecord(participantValue)
    const identifier = addIdentifier(identifiers, participant.id, 'participant')
    const label = readRequiredLabel(participant.label)

    lines.push(`  participant ${identifier} as ${label}`)
  })

  messages.forEach(messageValue => {
    const message = readRecord(messageValue)
    const source = resolveIdentifier(identifiers, message.from)
    const target = resolveIdentifier(identifiers, message.to)
    const label = escapeMermaid(readText(message.label, 160))
    let arrow: string

    switch (message.kind) {
      case 'request':
        arrow = '->>'
        break
      case 'response':
        arrow = '-->>'
        break
      default:
        throw new Error('Unsupported sequence message kind.')
    }

    lines.push(`  ${source}${arrow}${target}: ${label}`)
  })

  return lines
}

const renderState = (diagram: Record<string, unknown>): string[] => {
  const states = readArray(diagram.states, 32)
  const transitions = readArray(diagram.transitions, 64)
  const identifiers = new Map<string, string>()
  const lines = ['stateDiagram-v2']

  if (states.length === 0 || transitions.length === 0) {
    throw new Error('Each state diagram needs states and transitions.')
  }

  states.forEach(stateValue => {
    const state = readRecord(stateValue)

    if (state.id === '[*]') {
      throw new Error('The initial/final marker cannot be used as a state ID.')
    }

    const identifier = addIdentifier(identifiers, state.id, 'state')
    const label = readRequiredLabel(state.label)

    lines.push(`  state "${label}" as ${identifier}`)
  })

  const resolveState = (value: unknown): string =>
    value === '[*]' ? '[*]' : resolveIdentifier(identifiers, value)

  transitions.forEach(transitionValue => {
    const transition = readRecord(transitionValue)
    const source = resolveState(transition.from)
    const target = resolveState(transition.to)
    const label = escapeMermaid(readText(transition.label, 160)).replaceAll(
      ':',
      '#58;',
    )

    if (source === '[*]' && target === '[*]') {
      throw new Error('A state transition must reference at least one state.')
    }

    const annotation = label ? `: ${label}` : ''

    lines.push(`  ${source} --> ${target}${annotation}`)
  })

  return lines
}

const renderDiagram = (value: unknown): string => {
  const diagram = readRecord(value)
  const title = readText(diagram.title, 100)
  const explanation = readText(diagram.explanation, 500)
  let lines: string[]

  if (!title.trim()) {
    throw new Error('Each diagram needs a title.')
  }

  switch (diagram.type) {
    case undefined:
    case 'flowchart':
      lines = renderFlowchart(diagram)
      break
    case 'sequence':
      lines = renderSequence(diagram)
      break
    case 'state':
      lines = renderState(diagram)
      break
    default:
      throw new Error('Unsupported Mermaid diagram type.')
  }

  return [
    `### ${escapeMarkdown(title)}`,
    '',
    escapeMarkdown(explanation),
    '',
    '```mermaid',
    ...lines,
    '```',
  ].join('\n')
}

export const renderFlowCharts = (diagramData: string): string => {
  if (diagramData.length > MAX_OUTPUT_LENGTH) {
    throw new Error('The diagram data exceeds the output size limit.')
  }

  const result = readRecord(JSON.parse(diagramData))
  const diagrams = readArray(result.diagrams, 4)

  if (diagrams.length === 0) {
    throw new Error('The diagram data did not contain any diagrams.')
  }

  const markdown = diagrams.map(renderDiagram).join('\n\n')

  if (markdown.length > MAX_OUTPUT_LENGTH) {
    throw new Error('The rendered diagrams exceed the output size limit.')
  }

  return markdown
}
