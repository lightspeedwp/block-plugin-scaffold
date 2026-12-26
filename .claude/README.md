# Claude Code Configuration

This folder contains Claude Code settings and extensions for the block-plugin-scaffold.

## Files

- **settings.json** — Claude Code settings that apply to everyone working on this scaffold
- **settings.local.json** — Machine-specific overrides (Git-ignored; create from `settings.local.json.example`)
- **skills/** — Symlinks to shared agent skills
- **hooks/** — Pre-commit hooks and validation scripts

## Settings

### enabled plugins

This scaffold enables the `ls-claude-agents-router` plugin from the LightSpeed marketplace, which loads organisation agents from `lightspeedwp/.github` into Claude Code.

To use this plugin:
1. Clone `~/.github` from `lightspeedwp/.github` on the `develop` branch
2. Run `gh auth login` to authenticate with GitHub
3. Run `gh auth setup-git` to set up Git access
4. Claude Code will offer to install the plugin when you open this folder

## Skills

Skills in `skills/` are symlinks to `../block-plugin-scaffold/.agents/skills/`. The WordPress skills are vendored from WordPress/agent-skills.

To refresh vendor skills, run:
```bash
npm run sync:agent-skills
```

## Branch Validation

The `.claude/hooks/check-branch.mjs` hook runs before Bash and file edits to enforce branch naming conventions:
- Branch names must follow the pattern: `{type}/{scope}-{title}` (e.g., `feat/slider-autoplay`)
- Allowed types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`, etc.
- Never commit to `main`, `develop`, or `release/*`
- Avoid prefixes like `claude/`, `copilot/`, `openai/`, or `feature/`

Validate a branch name with:
```bash
node bin/check-branch-name.js my-branch-name
```

## Local Overrides

Create `.claude/settings.local.json` from the `.example` file to override settings for this machine only:

```bash
cp .claude/settings.local.json.example .claude/settings.local.json
```

This file is Git-ignored and will not be committed.

## See Also

- [CLAUDE.md](../CLAUDE.md) — Project-specific agent instructions
- [AGENTS.md](../AGENTS.md) — LightSpeed organisation agent rules
- `.github/instructions/` — Coding standards and linting rules
