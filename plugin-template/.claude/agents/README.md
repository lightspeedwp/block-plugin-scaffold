# Agent Adapters: {{name}}

This folder contains adapter files that enable Claude Code to load shared agent roles from `.agents/roles/` for the {{name}} plugin.

## Understanding the Adapter Pattern

The adapter pattern separates **workflow instructions** (the roles) from **tool integration** (the adapters):

- **Adapters** (this folder) — YAML frontmatter files that tell Claude Code which role to load and what tools the agent can use
- **Roles** (in `.agents/roles/`) — Markdown documents that contain the full workflow instructions and guidance

This separation allows multiple tools (Claude Code, Codex, Gemini CLI) to load the same role instructions without duplication, and lets generated plugins inherit shared roles while customising them as needed.

## How Adapters Work in Generated Plugins

Each adapter is a minimal file that:
1. Declares a name and description in YAML frontmatter (with {{name}} substituted)
2. Lists the tools the agent can use
3. References the full role in `.agents/roles/`

For example, `pr-agent.md` tells Claude Code:
- **What to call it**: `pr-agent`
- **What it does**: "Prepares pull requests for the {{name}} plugin"
- **What tools it can use**: Read, Grep, Glob, Bash, Edit, Write
- **Where the actual instructions are**: `.agents/roles/pr-agent.md`

## Adapter Roles in This Plugin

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

## Plugin-Specific Customisation

This plugin inherits its agent adapters and roles from the block-plugin-scaffold. You can customise agent behaviour:

1. **Without changing shared roles** — Edit the agent reference in the adapter frontmatter to point to a custom role
2. **To customise a role** — Copy the role from the scaffold's `.agents/roles/` to this plugin's `.agents/roles/`, then edit it

When you edit a role in this plugin's `.agents/roles/`, Claude Code (and other tools) use your version instead of the shared one from the scaffold.

### Example: Customising the Testing Agent

If your plugin has specific test requirements:
1. Copy `.agents/roles/testing-agent.md` from the scaffold
2. Edit it to match your plugin's test setup (Vitest, Playwright, PHPUnit)
3. The local copy in `.agents/roles/testing-agent.md` takes precedence over the shared one

Existing shared roles that you don't customise continue to come from the scaffold.

## Interaction with Other Adapters

This folder is specific to Claude Code. The same roles are also loaded by:

- **Codex** — via adapter files in `.codex/agents/`
- **Gemini CLI** — via adapter files in `.gemini/agents/`
- **Specification Kit** — via `.specify/` configuration

All these adapters reference the same role instructions from `.agents/roles/`, so changing a role updates all tools that use it.

## Inheritance from the Scaffold

When this plugin was generated from the block-plugin-scaffold:

1. These adapter files were created with {{name}} replaced by the plugin name
2. The `.agents/roles/` folder was copied from the scaffold
3. Skills in `.claude/skills/` were linked to the scaffold's shared skills
4. Settings in `.claude/settings.json` were customised for this plugin

Over time, you can customise roles and skills to suit the plugin's specific needs without losing the ability to inherit shared behaviour from the scaffold.

## Related Documentation

- [.agents/roles/INVENTORY.md](.agents/roles/INVENTORY.md) — Table of all available roles and their purposes
- [.agents/README.md](.agents/README.md) — Overview of shared skills and roles
- [.claude/README.md](../README.md) — Claude Code configuration guide for this plugin
- [AGENTS.md](../AGENTS.md) — Plugin-specific agent rules (extends organisation rules)
- [CLAUDE.md](../CLAUDE.md) — Project instructions referencing the agent system
- [block-plugin-scaffold/.claude/agents/README.md](../../../.claude/agents/README.md) — How adapters work in the scaffold

## See Also

- **Branch validation**: `.claude/hooks/check-branch.mjs` enforces branch naming before commits
- **Skills**: `.claude/skills/` include both symlinked vendor skills and plugin-specific Spec Kit skills
- **Hooks**: `.claude/hooks/` contains pre-tool-use validation scripts

## Customising for Your Plugin's Workflow

As your plugin develops:

1. Add plugin-specific instructions to `.agents/roles/` by copying and customising shared roles
2. Create new roles in `.agents/roles/` for workflows unique to your plugin
3. Update adapters in this folder to reference your custom roles
4. Document plugin-specific agent guidelines in [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md)

This keeps your plugin's agent system aligned with LightSpeed standards while accommodating its unique needs.
