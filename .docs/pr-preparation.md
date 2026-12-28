# Preparing draft PRs with diagrams

## Purpose

The creator-invoked PR preparation skill turns committed branch changes into a draft pull request with a complete description and useful Mermaid diagrams. It uses the active coding assistant and an approved GitHub integration, not a separate AI CLI or GitHub Actions workflow.

## Usage

```text
/pr-flow-chart
```

One invocation analyzes the branch, fills the repository's PR template, generates diagrams where valuable, pushes committed changes when needed, and opens a draft PR. If an open PR already exists for the same branch and target, its description is refreshed instead of creating a duplicate.

Optional instructions focus the diagrams without omitting other changes from the written summary:

```text
/pr-flow-chart Focus on login and error handling
```

Keep the workflow as a skill rather than a separate agent: it is a specific, user-invoked task, not a different assistant persona. Invoke it from the coding assistant's skill picker or slash command. A dedicated editor button would require an editor command or extension that invokes the same task; the skill file alone does not add a toolbar button.

## Business rules

- A publishing run requires committed changes relative to the target branch. Uncommitted changes alone stop publication; the creator must commit them.
- A dirty working tree does not block publishing committed changes. Local edits remain untouched and are excluded from the published summary.
- A branch without an upstream is pushed normally and given an upstream. Force-pushing, automatic commits, and rewriting history are not allowed.
- Drafts remain drafts. Refreshing an existing non-draft PR does not change its readiness state.
- Human-written PR notes and completed checklists are preserved. Conflicting edits require clarification.
- Tests that fail or were not run are disclosed, not hidden. They do not automatically prevent a draft from being opened.
- Authentication, permissions, push rejection, and unavailable integrations are real publication blockers. The prepared description remains available locally when publishing fails.
- Invoking the publishing workflow authorizes its ordinary branch push and draft creation or description update. Host approval prompts and organization restrictions still apply.
- Diagram selection depends on the changed behavior: flowcharts for business logic and navigation, sequence diagrams for interactions, and state diagrams for lifecycles. Unhelpful diagrams are omitted with an explanation.

## Preparing only

To generate the description without pushing or contacting a PR-writing integration:

```text
/pr-flow-chart Prepare only
```

To preview staged work before committing:

```text
/pr-flow-chart Prepare only; include staged changes
```

The complete Markdown is saved locally at the path returned by:

```bash
git rev-parse --git-path pr-flow-chart-body.md
```

This is the latest prepared description for the checkout. It is not committed or written into the shared PR template. It contains the entire PR body, including Mermaid fences, rather than a separate diagram attachment. Analysis may still use the active assistant's cloud service; prepare-only mode does not imply offline inference.

## Using the description from the command line

Run prepare-only mode first. Review the saved Markdown, commit the intended changes, and push the feature branch before creating a PR. Regenerate the body after changing the committed branch.

Where GitHub CLI is permitted, pass the saved file as the description:

```bash
gh pr create --draft --title "Describe the change" \
  --body-file "$(git rev-parse --git-path pr-flow-chart-body.md)"
```

For an existing PR, `gh pr edit <number> --body-file <path>` replaces its description. Review the file first so existing notes are not lost. Do not use GitHub CLI where the organization disables it.

If the organization permits direct GitHub REST API access instead, the following example reads the same file and creates a draft. It requires an approved token with pull-request write access, supplied as `GITHUB_TOKEN` through an approved credential mechanism. Never commit the token or put it in chat or shell history.

Optionally set `PULL_REQUEST_NUMBER` to update an existing PR's description instead of creating a new PR. Updating replaces the description but does not change the PR's readiness state. The repository and default base below are specific to this project.

```bash
PULL_REQUEST_TITLE="Describe the change" node --input-type=module - \
  "$(git rev-parse --git-path pr-flow-chart-body.md)" \
  "$(git branch --show-current)" <<'NODE'
import {readFileSync} from 'node:fs'

const [descriptionPath, headBranch] = process.argv.slice(2)
const token = process.env.GITHUB_TOKEN
const title = process.env.PULL_REQUEST_TITLE
const number = process.env.PULL_REQUEST_NUMBER

if (!token || !title || !descriptionPath || !headBranch) {
  throw new Error('Provide GITHUB_TOKEN, PULL_REQUEST_TITLE, a description file, and a feature branch.')
}

if (number && !/^[1-9]\d*$/.test(number)) {
  throw new Error('PULL_REQUEST_NUMBER must be a positive integer.')
}

const body = readFileSync(descriptionPath, 'utf8')
const endpoint = 'https://api.github.com/repos/Amsterdam/aapp_app_mobile/pulls'
const response = await fetch(number ? `${endpoint}/${number}` : endpoint, {
  method: number ? 'PATCH' : 'POST',
  headers: {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  },
  body: JSON.stringify(number
    ? {body}
    : {title, head: headBranch, base: process.env.PULL_REQUEST_BASE ?? 'main', draft: true, body}),
})

if (!response.ok) {
  throw new Error(`GitHub returned ${response.status}: ${await response.text()}`)
}

const result = await response.json()
console.log(result.html_url)
NODE
```

Use the API example only if direct API use is approved; it is not a workaround for an organization policy restricting automation or repository access. The Markdown body makes the diagrams part of the PR description, not uploaded images or comments.

## Major architectural decisions

- Generation and publication are one explicit creator action by default, with a separate prepare-only mode for manual workflows.
- The generated description is saved outside the tracked worktree so editor integrations and command-line PR creation can consume the same Markdown.
- The shared PR template stays generic. Branch-specific content is supplied as the PR body.
- The assistant retains its existing access and policies. Neither a custom agent nor a local output file makes inference offline or bypasses organization controls.
