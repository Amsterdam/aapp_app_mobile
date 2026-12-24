import {renderFlowCharts} from './explain-flow.mts'

const createDiagram = () => ({
  title: 'Changed login flow',
  explanation: 'The diff adds an access check.',
  nodes: [
    {id: 'start', label: 'Login', shape: 'terminal'},
    {id: 'check', label: 'Access allowed?', shape: 'decision'},
    {id: 'finish', label: 'Open app', shape: 'process'},
  ],
  edges: [
    {from: 'start', to: 'check', label: ''},
    {from: 'check', to: 'finish', label: 'Yes'},
  ],
})

const createSequenceDiagram = () => ({
  type: 'sequence',
  title: 'API interaction',
  explanation: 'The app sends a request and receives a response.',
  participants: [
    {id: 'app', label: 'App'},
    {id: 'service', label: 'API'},
  ],
  messages: [
    {from: 'app', to: 'service', label: 'Load data', kind: 'request'},
    {from: 'service', to: 'app', label: 'Data loaded', kind: 'response'},
  ],
})

const createStateDiagram = () => ({
  type: 'state',
  title: 'Loading lifecycle',
  explanation: 'Loading succeeds or finishes.',
  states: [
    {id: 'idle', label: 'Idle'},
    {id: 'ready', label: 'Ready'},
  ],
  transitions: [
    {from: '[*]', to: 'idle', label: ''},
    {from: 'idle', to: 'ready', label: 'Load succeeds'},
    {from: 'ready', to: '[*]', label: ''},
  ],
})

describe('renderFlowCharts', () => {
  it('renders mixed types while retaining legacy flowchart behavior', () => {
    const legacy = createDiagram()
    const explicit = {...legacy, type: 'flowchart'}

    expect(renderFlowCharts(JSON.stringify({diagrams: [explicit]}))).toBe(
      renderFlowCharts(JSON.stringify({diagrams: [legacy]})),
    )

    const result = renderFlowCharts(
      JSON.stringify({
        diagrams: [explicit, createSequenceDiagram(), createStateDiagram()],
      }),
    )

    expect(result.match(/```mermaid/g)).toHaveLength(3)
    expect(result).toContain(
      [
        'sequenceDiagram',
        '  participant participant0 as App',
        '  participant participant1 as API',
        '  participant0->>participant1: Load data',
        '  participant1-->>participant0: Data loaded',
      ].join('\n'),
    )
    expect(result).toContain(
      [
        'stateDiagram-v2',
        '  state "Idle" as state0',
        '  state "Ready" as state1',
        '  [*] --> state0',
        '  state0 --> state1: Load succeeds',
        '  state1 --> [*]',
      ].join('\n'),
    )
  })

  it('encodes colons inside state transition labels without changing their text', () => {
    const diagram = createStateDiagram()

    diagram.transitions[1].label = 'Changed status: ready'

    const result = renderFlowCharts(JSON.stringify({diagrams: [diagram]}))

    expect(result).toContain('state0 --> state1: Changed status#58; ready')
  })

  it('renders multiple valid Mermaid diagrams with decisions and labeled edges', () => {
    const result = renderFlowCharts(
      JSON.stringify({diagrams: [createDiagram(), createDiagram()]}),
    )

    expect(result.match(/```mermaid\nflowchart TD/g)).toHaveLength(2)
    expect(result).toContain('node0(["Login"])')
    expect(result).toContain('node1{"Access allowed?"}')
    expect(result).toContain('node2["Open app"]')
    expect(result).toContain('node0 --> node1')
    expect(result).toContain('node1 -->|"Yes"| node2')
  })

  it('escapes generated text instead of allowing diagram directives, Markdown, HTML, or mentions', () => {
    const diagram = createDiagram()
    const injectedText =
      '"]\nclick node0 "https://example.com"\n``` @everyone <img>'

    diagram.title = '[link](https://example.com) @everyone'
    diagram.nodes[0].id = injectedText
    diagram.nodes[0].label = injectedText
    diagram.edges[0].from = injectedText
    diagram.edges[0].label = injectedText

    const result = renderFlowCharts(JSON.stringify({diagrams: [diagram]}))

    expect(result).toContain(
      '&#91;link&#93;&#40;https://example.com&#41; &#64;everyone',
    )
    expect(result).toContain('#34;#93; click node0 #34;https://example.com#34;')
    expect(result).not.toContain('@everyone')
    expect(result).not.toContain('<img>')
    expect(result).not.toContain('\nclick ')
    expect(result.match(/```/g)).toHaveLength(2)
    expect(result).toContain('node0 -->|')
  })

  it.each([
    ['malformed JSON', '{'],
    ['fenced output', '```json\n{"diagrams":[]}\n```'],
    ['missing diagrams', '{}'],
    ['no diagrams', '{"diagrams":[]}'],
    [
      'too many diagrams',
      JSON.stringify({diagrams: Array(5).fill(createDiagram())}),
    ],
    [
      'missing nodes',
      JSON.stringify({diagrams: [{...createDiagram(), nodes: []}]}),
    ],
    [
      'too many nodes',
      JSON.stringify({
        diagrams: [{...createDiagram(), nodes: Array(33).fill({})}],
      }),
    ],
    [
      'too many edges',
      JSON.stringify({
        diagrams: [{...createDiagram(), edges: Array(65).fill({})}],
      }),
    ],
    ['invalid diagram data', JSON.stringify({diagrams: [null]})],
  ])('rejects invalid diagram data: %s', (_name, diagramData) => {
    expect(() => renderFlowCharts(diagramData)).toThrow()
  })

  it('rejects duplicate node IDs and edges pointing to missing nodes', () => {
    const duplicateDiagram = createDiagram()

    duplicateDiagram.nodes[1].id = 'start'

    expect(() =>
      renderFlowCharts(JSON.stringify({diagrams: [duplicateDiagram]})),
    ).toThrow('unique')

    const missingNodeDiagram = createDiagram()

    missingNodeDiagram.edges[0].to = 'missing'

    expect(() =>
      renderFlowCharts(JSON.stringify({diagrams: [missingNodeDiagram]})),
    ).toThrow('existing IDs')
  })

  it.each(['sequence', 'state'])(
    'escapes %s labels and replaces untrusted IDs with generated identifiers',
    type => {
      const injectedText = '";\n%%{init: {}}\n``` @everyone <img>'
      const diagram =
        type === 'sequence'
          ? {
              ...createSequenceDiagram(),
              participants: [{id: injectedText, label: injectedText}],
              messages: [
                {
                  from: injectedText,
                  to: injectedText,
                  label: injectedText,
                  kind: 'request',
                },
              ],
            }
          : {
              ...createStateDiagram(),
              states: [{id: injectedText, label: injectedText}],
              transitions: [
                {
                  from: injectedText,
                  to: injectedText,
                  label: injectedText,
                },
              ],
            }
      const result = renderFlowCharts(JSON.stringify({diagrams: [diagram]}))

      expect(result).toContain('#34;#59; #37;#37;#123;init: #123;#125;#125;')
      expect(result).not.toContain('%%{')
      expect(result).not.toContain('@everyone')
      expect(result).not.toContain('<img>')
      expect(result.match(/```/g)).toHaveLength(2)
    },
  )

  it.each([
    [
      'unknown type',
      {...createDiagram(), type: 'raw-mermaid'},
      'Unsupported Mermaid diagram type',
    ],
    [
      'null type',
      {...createDiagram(), type: null},
      'Unsupported Mermaid diagram type',
    ],
    [
      'duplicate participants',
      {
        ...createSequenceDiagram(),
        participants: [
          {id: 'app', label: 'App'},
          {id: 'app', label: 'API'},
        ],
      },
      'unique',
    ],
    [
      'duplicate states',
      {
        ...createStateDiagram(),
        states: [
          {id: 'idle', label: 'Idle'},
          {id: 'idle', label: 'Ready'},
        ],
      },
      'unique',
    ],
    [
      'unknown participant reference',
      {
        ...createSequenceDiagram(),
        messages: [{from: 'app', to: 'missing', label: '', kind: 'request'}],
      },
      'existing IDs',
    ],
    [
      'unknown state reference',
      {
        ...createStateDiagram(),
        transitions: [{from: 'idle', to: 'missing', label: ''}],
      },
      'existing IDs',
    ],
    [
      'unknown message kind',
      {
        ...createSequenceDiagram(),
        messages: [{from: 'app', to: 'service', label: '', kind: 'raw-arrow'}],
      },
      'Unsupported sequence message kind',
    ],
    [
      'reserved state ID',
      {...createStateDiagram(), states: [{id: '[*]', label: 'Reserved'}]},
      'cannot be used as a state ID',
    ],
    [
      'transition without a state',
      {
        ...createStateDiagram(),
        transitions: [{from: '[*]', to: '[*]', label: ''}],
      },
      'at least one state',
    ],
    [
      'missing participants',
      {...createSequenceDiagram(), participants: []},
      'participants and messages',
    ],
    [
      'missing messages',
      {...createSequenceDiagram(), messages: []},
      'participants and messages',
    ],
    [
      'missing transitions',
      {...createStateDiagram(), transitions: []},
      'states and transitions',
    ],
    [
      'blank state label',
      {...createStateDiagram(), states: [{id: 'idle', label: ''}]},
      'non-empty labels',
    ],
    [
      'blank participant label',
      {
        ...createSequenceDiagram(),
        participants: [{id: 'app', label: ' \n'}],
      },
      'non-empty labels',
    ],
  ])('rejects %s', (_name, diagram, error) => {
    expect(() =>
      renderFlowCharts(JSON.stringify({diagrams: [diagram]})),
    ).toThrow(error)
  })

  it('rejects unsupported shapes and overlong labels', () => {
    const diagram = createDiagram()

    diagram.nodes[0].shape = 'raw-mermaid'

    expect(() =>
      renderFlowCharts(JSON.stringify({diagrams: [diagram]})),
    ).toThrow('Unsupported')

    diagram.nodes[0].shape = 'process'
    diagram.nodes[0].label = 'a'.repeat(161)

    expect(() =>
      renderFlowCharts(JSON.stringify({diagrams: [diagram]})),
    ).toThrow('160 characters')
  })

  it('rejects diagram data and rendered Markdown that exceed the size budget', () => {
    expect(() => renderFlowCharts('a'.repeat(60_001))).toThrow('size limit')

    const diagram = {
      ...createDiagram(),
      nodes: [{id: 'start', label: 'Start', shape: 'process'}],
      edges: Array.from({length: 64}, () => ({
        from: 'start',
        to: 'start',
        label: '@'.repeat(160),
      })),
    }

    expect(() =>
      renderFlowCharts(JSON.stringify({diagrams: [diagram, diagram]})),
    ).toThrow('size limit')
  })
})
