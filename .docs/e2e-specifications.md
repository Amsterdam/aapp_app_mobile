# E2E specification preparation

## Purpose

The creator-invoked editor skill assesses feature changes for user journeys that
need end-to-end coverage. When necessary, it prepares local draft specifications
for review and inclusion in the feature's pull request. E2E test implementation
remains in the separate test repository; this skill does not contact it.

## Usage

Invoke the skill from the coding assistant's skill picker or slash command:

```text
/e2e-specs
```

By default, it compares committed branch changes against the merge base with the
locally available target branch. A PR does not need to exist. An explicit target
takes precedence over a known PR target, followed by local `origin/main` or
`main`. Local references may be stale; the skill does not fetch automatically.

To assess specifications related to a particular module, add its module name:

```text
/e2e-specs <MODULE_NAME>
```

For example:

```text
/e2e-specs boat-charging
```

The skill checks the module's related specifications and creates or updates them
when necessary.

To include work that has not been committed:

```text
/e2e-specs Include uncommitted changes
```

To assess without editing any files:

```text
/e2e-specs Assess only
```

The module name can be combined with other options, including an explicit target:

```text
/e2e-specs boat-charging; assess only; include uncommitted changes; compare against origin/release
```

Use the skill before preparing a PR, or rerun it after feature changes. Review
and commit resulting specifications with the feature using the normal workflow.
The skill does not stage, commit, push, or update PRs automatically.

## Business rules

- The entire selected branch comparison is assessed, including shared and
  platform changes that affect modules. A touched module does not automatically
  require new scenarios.
- A supplied module name directs attention to its related specifications without
  silently omitting other branch changes from the assessment.
- Behavior-preserving changes and isolated presentation states normally do not
  need specification updates.
- The assessment explicitly reports `update-required`, `no-update`, or
  `needs-review` in the editor conversation. Missing evidence and ambiguous
  business rules require questions rather than invented behavior. Unresolved
  questions prevent speculative specification edits.
- Uncommitted feature changes are excluded unless explicitly requested. Existing
  local specification edits are always preserved; conflicting changes require
  clarification.
- Specifications are stored separately from module business documentation in
  [modules](./modules), using `<module>.e2e.md` filenames.
- Scenario IDs follow `<module>-001`, `<module>-002`, etc. Keep an existing
  journey's ID when its behavior changes. IDs are stable and never reused.
- Added and materially changed scenarios are `draft`. Human reviewers can mark
  them `reviewed`. Removed journeys remain as `retired`, with the reason recorded.
  Unchanged reviewed scenarios retain their status.
- Scenarios describe user behavior, not implementation. They contain no test
  code, selectors, or component/function names. Required data and dependency
  controls are requirements, not claims that test fixtures already exist.
- Generated specifications require human review before merging.
- Repeated assessment of unchanged evidence should not produce further edits.
  Existing scenarios that already cover changed behavior need no rewrite.
- Concurrent source or specification changes require reassessment rather than
  overwriting work.
- Specification changes merged into `main` can become the future downstream
  trigger. No merge-time detection or cross-repository handoff is installed yet.

## Scenario format

Each module specification starts with its purpose and groups scenarios under
stable IDs. Each active scenario includes all the fields illustrated below.
Use critical journeys and consequential state variations, not every possible
visual state.

The following is an illustrative format, not a verified requirement for a
particular module:

```markdown
### example-001 — Recover from a failed request

- Status: draft
- Purpose: Let the user recover without repeating completed steps.
- Priority: critical
- Platforms: iOS, Android

#### Preconditions

- The user has completed the preceding journey steps.
- The initial data request fails, with no cached result available.

#### User actions

1. Open the relevant feature.
2. Observe the failure.
3. Restore service availability and retry.

#### Expected outcomes

- The failure and recovery option are visible.
- Retrying displays the requested result without repeating completed steps.
- The error is no longer displayed.

#### Test-data and dependency requirements

- A known successful response.
- Control over an initial failure followed by a successful retry.

#### Open questions

- None.
```

## Major architectural decisions

This is a user-invoked skill, not a separate agent or a PR-triggered workflow.
It uses the active editor assistant's selected model, approved tools, and
existing permissions. Copilot CLI is not permitted by the organization and is
not invoked. No AI CLI, GitHub App, Actions secret, or publishing token is
required.

The skill only edits local module specifications. It does not claim that its
instructions enforce a sandbox: ordinary host permissions, approvals, and
organization restrictions still apply. Using the editor does not make inference
offline. The creator remains responsible for review, committing, and publishing.
