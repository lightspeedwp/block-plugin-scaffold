# Development Guide

This guide covers local development setup and workflows for the block-plugin-scaffold.

## Prerequisites

- **Node.js:** 24.x or later (required for type-stripping in scripts)
- **npm:** 10.x or later
- **PHP:** 8.0 or later (for PHPUnit and PHPCS)
- **Composer:** 2.x or later (for PHP tooling)

## Local Setup

### 1. Clone and Install

```bash
git clone https://github.com/lightspeedwp/block-plugin-scaffold.git
cd block-plugin-scaffold
npm install
composer install
```

### 2. Configure Git Hooks

The scaffold uses pre-commit hooks for validation:

```bash
npm run setup:git-hooks
```

This installs Husky hooks that check:
- Branch names (via `.claude/hooks/check-branch.mjs`)
- Changelog entries
- Linting and formatting

### 3. Create a Local Claude Settings Override

```bash
cp .claude/settings.local.json.example .claude/settings.local.json
```

Edit `.claude/settings.local.json` to customize Claude Code settings for your machine.

## Common Tasks

### Generate a Plugin

To create a new plugin from the scaffold:

```bash
npm run generate:plugin -- --config my-plugin-config.json
```

Or interactively:

```bash
npm run generate:plugin
```

See `plugin-template/` for the template structure.

### Linting and Formatting

```bash
# Lint JavaScript, CSS, package.json, block.json, and Markdown
npm run lint

# Format code with Prettier
npm run format

# PHP linting (requires Composer)
composer run lint
composer run lint:fix
```

### Testing

```bash
# JavaScript/TypeScript tests (Vitest)
npm run test:unit
npm run test:unit -- --coverage

# PHP tests (PHPUnit)
composer run test

# Static analysis (PHPStan)
composer run phpstan

# All tests
npm run test
```

### Building

```bash
# Watch mode (development)
npm run start

# Build once (production)
npm run build
```

## Workflow

### Creating a Feature

1. **Create a branch:**
   ```bash
   git checkout develop
   git pull
   git checkout -b feat/my-feature
   ```

2. **Make changes** to `plugin-template/` or scaffold tooling

3. **Validate your code:**
   ```bash
   npm run lint
   npm run test
   ```

4. **Add a changelog entry:**
   Edit `CHANGELOG.md` under `## [Unreleased]`:
   ```markdown
   ### Added
   - Description of the new feature
   ```

5. **Commit and push:**
   ```bash
   git add .
   git commit -m "feat: description of change"
   git push origin feat/my-feature
   ```

6. **Open a pull request:**
   - Base branch: `develop`
   - Use the PR template from [lightspeedwp/.github](https://github.com/lightspeedwp/.github/tree/develop/.github/PULL_REQUEST_TEMPLATE)

### Fixing a Bug

Same as features, but use `fix/` prefix:

```bash
git checkout -b fix/bug-description
```

## Project Structure

| Path | Purpose |
| --- | --- |
| `plugin-template/` | Template for generated plugins |
| `scripts/` | Node.js generator tooling (TypeScript) |
| `scripts/mcp/` | MCP generation tooling (Vitest) |
| `docs/` | Documentation |
| `.claude/` | Claude Code configuration |
| `.github/` | GitHub workflows and configuration |
| `tests/` | Tests for the scaffold itself |

## Documentation

- [CONTRIBUTING.md](./CONTRIBUTING.md) — Contribution guidelines
- [AGENTS.md](./AGENTS.md) — Agent rules and coding standards
- [.claude/README.md](./.claude/README.md) — Claude Code setup
- [docs/](./docs/) — Detailed guides and architecture

## CI/CD

GitHub Actions workflows run automatically on pull requests:

- **Linting:** JavaScript, CSS, PHP, Markdown
- **Tests:** Vitest, PHPUnit, PHPStan
- **Build:** Verify plugin generation works

All checks must pass before merging to `develop`.

## Troubleshooting

### Linting fails

Run the formatter:
```bash
npm run format
npm run lint:fix
```

### Pre-commit hook fails

The hook runs `.claude/hooks/check-branch.mjs` to validate branch names and changelog entries. Fix issues and try again:

```bash
git add .
git commit -m "..."
```

### Tests fail

Check test output for details. Common issues:

- **Node.js version:** Ensure Node 24+ is installed
- **Dependencies:** Run `npm install` and `composer install`
- **PHP version:** Ensure PHP 8.0+ is installed

## Getting Help

- **Issues:** Use templates from [lightspeedwp/.github](https://github.com/lightspeedwp/.github/tree/develop/.github/ISSUE_TEMPLATE)
- **Documentation:** See [docs/](./docs/)
- **Agent instructions:** See [AGENTS.md](./AGENTS.md) and [.claude/README.md](./.claude/README.md)
