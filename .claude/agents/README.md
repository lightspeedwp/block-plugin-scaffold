# Agent Adapters

This folder contains adapter files that enable Claude Code to load shared agent roles from `.agents/roles/` for the block-plugin-scaffold repository.

## Understanding the Adapter Pattern

The adapter pattern separates **workflow instructions** (the roles) from **tool integration** (the adapters):

- **Adapters** (this folder) — YAML frontmatter files that tell Claude Code which role to load and what tools the agent can use
- **Roles** (in `.agents/roles/`) — Markdown documents that contain the full workflow instructions and guidance

This separation allows multiple tools (Claude Code, Codex, Gemini CLI) to load the same role instructions without duplication.

## How Adapters Work

Each adapter is a minimal file that:
1. Declares a name and description in YAML frontmatter
2. Lists the tools the agent can use
3. References the full role in `.agents/roles/`

For example, `pr-agent.md` tells Claude Code:
- **What to call it**: `pr-agent`
- **What it does**: "Prepares pull requests for the block-plugin-scaffold"
- **What tools it can use**: Read, Grep, Glob, Bash, Edit, Write
- **Where the actual instructions are**: `.agents/roles/pr-agent.md`

## Adapter Roles in This Scaffold

| Role | Purpose | Triggers |
| --- | --- | --- |
| `testing-agent.md` | Decide which tests are needed, add or update them, run them and report results. | `npm run test:*` failures, test-related changes |
| `reviewer-agent.md` | Review diffs and report findings without changing code. | PR reviews, code quality checks |
| `pr-agent.md` | Prepare branches for review and write pull request descriptions. | Before creating a pull request |
| `release-agent.md` | Prepare releases for the tag-driven CI workflow. | Release preparation |
| `changelog-agent.md` | Keep CHANGELOG.md accurate and consistent. | Before commits, as part of PR workflow |
| `branches-agent.md` | Ensure work happens on correctly named branches. | On new branch creation |
| `issue-agent.md` | Turn bug reports into clear issues and triage existing ones. | Issue review and standardisation |
| `labeling-agent.md` | Apply the organisation's labels consistently. | PR and issue labeling |
| `playwright-agent.md` | Add and run end-to-end tests using Playwright and wp-env. | End-to-end test coverage |
| `document-reviewer-agent.md` | Check that documentation matches plugin behaviour and reads clearly. | Documentation review |

## Finding Full Role Instructions

To read the complete workflow instructions for any role:

1. Click on the role name in the table above, or
2. Navigate to `.agents/roles/<role-name>.md` in your editor
3. Read the markdown — it contains detailed steps, examples, and guidance

The adapter files here are intentionally minimal; they link to the full instructions without duplicating them.

## Adapters in Generated Plugins

Generated plugins get copies of these adapters in `plugin-template/.claude/agents/` with Mustache variable substitution (e.g., `{{name}}` → plugin name). The underlying roles are inherited from `.agents/roles/` in the generated plugin's own `.agents/` folder.

See [plugin-template/.claude/agents/README.md](../plugin-template/.claude/agents/README.md) for how adapters work in a generated plugin.

## Customising Agent Behaviour

To customise an agent's behaviour:

1. **For the scaffold only**: Edit `.agents/roles/<role-name>.md` directly
2. **For generated plugins**: The plugin template includes customisable copies of the roles in `.agents/roles/`; edit them to adjust behaviour for that plugin only

Changes to roles in the scaffold are inherited by generated plugins created from it. Existing plugins keep their own copies and do not update automatically.

## Interaction with Other Adapters

This folder is specific to Claude Code. The same roles are also loaded by:

- **Codex** — via adapter files in `.codex/agents/`
- **Gemini CLI** — via adapter files in `.gemini/agents/`
- **Specification Kit** — via `.specify/` configuration

All these adapters reference the same role instructions from `.agents/roles/`, so changing a role updates all tools that use it.

## Related Documentation

- [.agents/README.md](../../.agents/README.md) — Overview of shared skills and roles
- [.claude/README.md](../README.md) — Claude Code configuration guide
- [AGENTS.md](../../AGENTS.md) — LightSpeed organisation agent rules
- [plugin-template/.claude/agents/README.md](../plugin-template/.claude/agents/README.md) — How adapters work in generated plugins

## See Also

- **Branch validation**: `.claude/hooks/check-branch.mjs` enforces branch naming before commits
- **Skills**: `.claude/skills/` are symlinks to vendor WordPress skills in `.agents/skills/`
- **Generated plugins**: The plugin template copies these adapters and customises them for each new plugin
