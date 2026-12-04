# AGENTS.md

This file applies to the entire `vbook-ext-pi` repository. It contains vBook extensions and the tooling used to test and release them. Each extension keeps its editable scripts in `src/`, its manifest in `plugin.json`, and its generated package in `plugin.zip`. See [README.md](README.md) for the repository layout.

## Working tree and permissions

- Before editing, run `git status --short --branch` and inspect the relevant diff. Preserve existing changes and keep edits within the requested scope. Use separate worktrees for concurrent agents. If your task requires overwriting someone else's change, ask first.
- Build, install, commit, push, publish, and destructive Git or file operations require an explicit request for that action.
- Keep API keys, cookies, and private device or server addresses out of tracked files.
- Before handing back changes, inspect the final diff and report what changed, what you verified, and what remains unverified.

## vBook extension work

- **Create, fix, test, audit, refactor, build, or install.** Open [.agents/skills/vbook-extensions/SKILL.md](.agents/skills/vbook-extensions/SKILL.md) as a repository file and follow its mode and reference links. The workflow uses local Markdown files and a CLI. It requires no agent-specific skill loader.
- **Develop or release.** Follow [docs/WORKFLOW.md](docs/WORKFLOW.md). Edit plaintext `src/` for script changes. Generate `plugin.zip` with the CLI during release, together with the version bump and registry updates.
- **Change the engine contract.** Keep [the root contract](extension-api.md) and [the skill copy](.agents/skills/vbook-extensions/reference/extension-api.md) identical. Update affected guidance and templates after both copies.
- **Resume work or connect a device.** Read [HANDOFF.md](HANDOFF.md) and any relevant extension handoff. See [docs/SYSTEM-OVERVIEW.md](docs/SYSTEM-OVERVIEW.md) for runtime architecture.

## Commands and verification

Run commands from the repository root. Extension testing needs Node.js and a configured vBook developer server. See [device setup](docs/WORKFLOW.md#11-chuẩn-bị-một-lần).

- Check device connectivity with `node .agents/skills/vbook-extensions/scripts/vbook.js connect`.
- Test an affected script with `node .agents/skills/vbook-extensions/scripts/vbook.js test <ext> <script.js> [args...]`. Use the same CLI for authorized build and install operations. Report each affected script as `UNTESTED` if the required device or test input is unavailable.
- Before committing, run `python scripts/check_repo.py` and require exit 0.

## Agent skills

### Issue tracker

Issue và spec là file markdown trong `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Dùng bộ nhãn mặc định (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), ghi ở dòng `Status:` của file issue. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: một `GLOSSARY.md` và `docs/adr/` ở thư mục gốc. See `docs/agents/domain.md`.
