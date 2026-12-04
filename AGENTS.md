# Repository agent guidance

Applies to Codex, AGY, and Pi.

## Working in this repository

- Before editing, run `git status --short --branch` and inspect the relevant diff. Preserve existing changes and keep edits within the requested scope. Use separate worktrees for concurrent agents. If your task requires overwriting someone else's change, ask first.
- Build, install, commit, push, publish, and destructive Git or file operations require an explicit request for that action. Use `python scripts/check_repo.py` before committing. Exit 0 is required.
- Keep API keys, cookies, and private device or server addresses out of tracked files.
- Before handing back changes, inspect the final diff and report what changed, what you verified, and what remains unverified.

## vBook extension work

- **Create, fix, test, audit, refactor, build, or install.** Read the full [canonical skill](.agents/skills/vbook-extensions/SKILL.md) before acting. Follow its routing and use `.agents/skills/vbook-extensions/scripts/vbook.js` for test, build, and install. Keep agent-specific copies limited to pointers to this skill.
- **Develop or release.** Follow [docs/WORKFLOW.md](docs/WORKFLOW.md). Edit plaintext `src/` for script changes. Apply the version bump, package build, and registry updates together during release.
- **Change the engine contract.** Keep [the root contract](extension-api.md) and [the skill copy](.agents/skills/vbook-extensions/reference/extension-api.md) identical. Update affected guidance and templates after both copies.
- **Resume work or connect a device.** Read [HANDOFF.md](HANDOFF.md) and the relevant extension handoff. Use [README.md](README.md) for the repo layout and [docs/SYSTEM-OVERVIEW.md](docs/SYSTEM-OVERVIEW.md) for runtime architecture.

## Agent skills

### Issue tracker

Issue và spec là file markdown trong `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Dùng bộ nhãn mặc định (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), ghi ở dòng `Status:` của file issue. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: một `GLOSSARY.md` và `docs/adr/` ở thư mục gốc. See `docs/agents/domain.md`.
