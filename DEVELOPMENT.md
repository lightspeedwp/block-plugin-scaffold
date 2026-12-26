---
title: Block Plugin Scaffold Development
description: Setup and contribution guide for the block plugin generator scaffold
type: Guide
last_updated: 2026-12-26
---

# Block Plugin Scaffold Development

This is a **generator scaffold**, not a WordPress repository. It provides tooling to create block plugin templates.

## Prerequisites

- [Node.js](https://nodejs.org/) 26.13.0 or later (see `.nvmrc`)
- [npm](https://www.npmjs.com/) 10 or later
- [Composer](https://getcomposer.org/) (for plugin template dependencies)

## Installation & Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

   > **Note on scripts:** npm 11+ only runs install scripts with `allowScripts` approval. This scaffold's dependencies use prebuilt binaries, so no approval needed.

2. **Verify the setup:**

   ```bash
   npm run lint
   npm run test:agent-skills
   npm run test:mcp
   ```

## Development Scripts

**Agent Tooling** (TypeScript scripts in `scripts/`):

- `npm run sync:agent-skills` - Sync WordPress agent skills from the vendored source
- `npm run test:agent-skills` - Run Jest tests for agent tooling (80% coverage enforced)

**MCP Generation** (TypeScript in `scripts/mcp/`):

- `npm run test:mcp` - Run Vitest tests for MCP generation (80% coverage enforced)
- `npm run build:mcp` - Build MCP plugin generation tooling

**Plugin Template** (the actual generated plugin template in `plugin-template/`):

- See `plugin-template/DEVELOPMENT.md` for plugin template development

**Validation:**

- `npm run lint` - Lint all source files and configuration
- `npm run format:check` - Check code formatting

## Project Structure

| Path | Purpose |
| --- | --- |
| `plugin-template/` | The source for generated block plugins (see `plugin-template/DEVELOPMENT.md`) |
| `scripts/` | TypeScript tooling (agent skills sync, generators, etc.) |
| `scripts/mcp/` | TypeScript MCP plugin generation (runs directly with Node type stripping) |
| `.agents/skills/` | Symlinks to shared agent skills from `.agents/` |
| `.github/agents/` | Scaffold's own agents and workflows |
| `docs/` | Scaffold documentation |

## Git Hooks

`npm install` sets up a pre-commit hook with [Lefthook](https://lefthook.dev/). The hook:

1. Checks branch naming: `{type}/{scope}-{title}` (e.g., `feat/mcp-generation`)
2. Requires `CHANGELOG.md` entries for code changes
3. Runs linters on staged files
4. Validates agent tooling and MCP tests

Skip a check with `LEFTHOOK_EXCLUDE=check1,check2 git commit`, or all with `--no-verify`.

## Testing

**Agent Skills** (Jest, 80% coverage):

```bash
npm run test:agent-skills
```

**MCP Generation** (Vitest, 80% coverage):

```bash
npm run test:mcp
```

Check coverage:

```bash
npm run test:agent-skills -- --coverage
npm run test:mcp -- --coverage
```

## Generating a Plugin from This Scaffold

The `plugin-template/` folder is the source for generated plugins. To create a new plugin:

1. See `plugin-template/DEVELOPMENT.md` for the template's own development guide
2. Use your generation tooling to copy `plugin-template/` and substitute mustache variables
3. The generator should use `scripts/generate-plugin.js` or build your own using the same patterns

## Documentation

- **Plugin Template:** [plugin-template/DEVELOPMENT.md](plugin-template/DEVELOPMENT.md)
- **MCP Generation:** [docs/MCP-PLUGIN-GENERATION.md](docs/MCP-PLUGIN-GENERATION.md)
- **Agent Skills:** `.agents/skills/VENDORED.md` (what's included and from where)
- **Coding Standards:** `.github/instructions/coding-standards.instructions.md`

---

**Block Plugin Scaffold** | [GPL-2.0-or-later](https://www.gnu.org/licenses/gpl-2.0.html)
