# Contributing to mikairo-front

This repository follows the Lúmina W standard shared by the TerraCore
repositories: the git flow, commit format and PR rules come from
`@lumina-w/dev-standards`, and CI checks run through the reusable workflows of
`lumina-w/engineering-standards`. Full text of the flow: `.claude/shared-git-flow.md`.

## Contents

<!-- toc -->

- [Branch flow](#branch-flow)
- [Branches and commits](#branches-and-commits)
  - [Branch names](#branch-names)
  - [Commit messages](#commit-messages)
- [Pull requests](#pull-requests)
- [Review checklist](#review-checklist)
- [Definition of done](#definition-of-done)
- [Repository setup](#repository-setup)

<!-- tocstop -->

## Branch flow

- Flow `dev -> stg -> main`. Every task starts from an up-to-date `dev`.
- Nobody pushes to `dev`, `stg` or `main`. Promotion is PR-only, one stage at a
  time: `dev -> stg` (daily, automatic) and `stg -> main` (by the owner, by
  hand).
- `.commitlintrc.json` extends `@lumina-w/dev-standards/commitlint`, the same
  single line the TerraCore repositories carry. Typical scopes here: `ui`,
  `core`, `a11y`, `auth`, `security`, `tests`, `config`, `deps`, `docs`.

## Branches and commits

The values below come from `rules/flow.json` (`branch_naming`) and
`rules/commit-format.env` in `lumina-w/engineering-standards`, which the hooks
and CI enforce. A test there keeps this table identical to them.

### Branch names

Format: `<type>/<short-kebab-case-description>`, or
`<type>/<TICKET-123>-<description>` with a ticket.

| Type | Use it for |
|---|---|
| `feature` | A new capability (`feat` is accepted too) |
| `fix` | A bug fix |
| `chore` | Maintenance with no behaviour change |
| `refactor` | Restructuring code without changing behaviour |
| `docs` | Documentation only |
| `test` | Tests only |
| `security` | A security fix or hardening |

- One task, one branch, one pull request.
- Never a `claude/` prefix or any tool's auto-generated name.
- Exempt: `renovate/*` and `dependabot/*`, opened by bots.

### Commit messages

Format: `<type>(<scope>): <imperative description>`

| Rule | Value |
|---|---|
| Scope | Mandatory, from the list below |
| Header length | 72 characters at most (a trailing ` (#<number>)` does not count) |
| Description | Imperative, lowercase after `: `, no trailing period, no em dash |
| Body | Optional: why the change exists, not what the diff does |
| Breaking change | `!` after the scope and a `BREAKING CHANGE:` footer |

| Type | Use it for |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation only |
| `style` | Formatting with no logic change |
| `refactor` | Code change that neither fixes nor adds |
| `perf` | A performance improvement |
| `test` | Adding or fixing tests |
| `build` | Build system, packaging or dependency tooling |
| `ci` | CI configuration and workflows |
| `chore` | Maintenance that fits no other type |
| `revert` | Reverting an earlier commit |

| Scope | Area |
|---|---|
| `api` | API endpoints and contracts |
| `ui` | User interface |
| `db` | Database, models and migrations |
| `auth` | Authentication and authorization |
| `ci` | CI pipelines |
| `deploy` | Deployment and infrastructure |
| `docs` | Documentation |
| `config` | Configuration and rules |
| `tests` | Test suites and fixtures |
| `security` | Security controls |
| `deps` | Dependencies |
| `core` | Core domain logic |
| `seo` | Search engine optimization |
| `a11y` | Accessibility |
| `billing` | Billing and payments |
| `release` | Versions and releases |

Examples: `feat(auth): add password reset endpoint`,
`fix(ui): keep the toast above open dialogs`.

The pull request title uses the same format; it becomes the merge commit's
message.

## Pull requests

- Base `dev`, not a draft when ready, title in the commit format above (the PR
  is squash-merged, so the title is the commit that lands on `dev`).
- Body in English with `## What`, `## Why`, `## Test plan` and
  `## Not verified` (`.github/pull_request_template.md`). Tick only what was
  actually run.
- Merge into `dev` is automatic once the required checks are green
  (`automerge-dev.yml`). Nobody merges into `dev` by hand.

## Review checklist

- Scope: the change stays inside the MVP (`mikairo-docs/docs/product/mvp-scope.md`).
- Contract: every API call matches `mikairo-docs/docs/api/openapi.yaml`; rule
  computations match `mikairo-docs/docs/product/business-rules.md`.
- Offline: reads from Dexie, writes through the outbox, works with the network
  off or says why it cannot.
- Language: English in code and docs; user-facing strings in `es` and `en`.
- Safety: no secrets, no real configuration values, no TerraCore code, no token in JavaScript storage.
- Traceability: `CHANGELOG.md` entry under "Unreleased";
  `.claude/CHECKPOINT.md` overwritten.

## Definition of done

Documentation phase: every item of the review checklist holds and internal
links resolve. Build phase: `mikairo-docs/docs/quality/definition-of-done.md`,
plus the frontend commands (format check, lint, typecheck, tests, build,
audit) passing locally and in CI. The commands are
placeholders in `CLAUDE.md` until the project exists.

## Repository setup

Done on 09-11-2026:

- Branches `dev` and `stg` created from `main`.
- The six shared flow callers (`automerge-dev.yml`, `commit-lint.yml`,
  `pr-title.yml`, `validate-pr-base.yml`, `delete-merged-branches.yml`,
  `promote-dev-to-stg.yml`) copied byte-identical from the other Lúmina W
  repos, pinned to `lumina-w/engineering-standards@v1.5.0` (bumped by its release
  propagation) and to `dev-standards-ref: v0.6.0`.
- `ci.yml` with the gitleaks job.
- `.commitlintrc.json` extending `@lumina-w/dev-standards/commitlint` and
  `.claude/shared-git-flow.md` copied from `@lumina-w/dev-standards`.

Local hooks, once per clone (layer 1 git hooks and layer 2 Claude Code
adapters of `@lumina-w/dev-standards`; the symlinks are gitignored):

```sh
bash <path to a dev-standards checkout>/setup.sh --manager=none
```

Pending, in GitHub settings (needs admin rights):

1. Make `dev` the default branch, so the scheduled
   workflows (`promote-dev-to-stg.yml`, `delete-merged-branches.yml`) run from
   it.
2. Turn on "Allow auto-merge" and "Automatically delete head branches".
3. Apply branch protection from `rules/flow.json` of `@lumina-w/dev-standards`
   (by the `repo-sync` workflow of `lumina-w/engineering-standards`, or by hand).
4. Secrets: `AUTOMERGE_APP_PRIVATE_KEY` (organization), `GITLEAKS_LICENSE` (Actions store).
5. Give this repository access to the runner group `mikairo-build`, which
   holds the build runners (`["self-hosted", "build", "mikairo"]`) and the
   image runners (`["self-hosted", "image", "mikairo"]`). While the repo is
   private, no job uses GitHub-hosted runners: the quality job uses the
   image runner for memory, and the e2e job and image publish use it for
   `apt-get` or Docker. Other jobs run on the build runner. Since 2026-12-06
   the repo is public for a while (owner decision) and every job runs on
   `ubuntu-latest`.

When the application code arrives:

6. Add the CI caller of `shared-ci-vite-react.yml` (job `ci`), the pnpm audit
   (`audit`) and Lighthouse with the Vite project.
