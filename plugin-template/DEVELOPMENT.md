# Development Guide for {{name}}

This guide covers local development setup and workflows for {{name}}.

## Prerequisites

- **Node.js:** 24.x or later
- **npm:** 10.x or later
- **PHP:** {{requires_php}} or later
- **Composer:** 2.x or later
- **WordPress:** {{requires_wp}} or later (for end-to-end tests)

## Local Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd <repository-name>
npm install
composer install
```

### 2. Configure Git Hooks

The plugin uses pre-commit hooks for validation:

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
# JavaScript/TypeScript unit tests (Vitest)
npm run test:unit
npm run test:unit -- --coverage

# End-to-end tests (Playwright)
npm run env:start          # Start wp-env
npm run test:e2e           # Run Playwright tests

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

2. **Make changes** to blocks, PHP, or styles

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
| `src/blocks/` | Gutenberg blocks with `block.json` |
| `src/components/` | Shared React components |
| `src/hooks/` | Shared React hooks |
| `src/utils/` | Shared utilities |
| `inc/` | PHP classes and helpers |
| `test/unit/` | Vitest unit tests |
| `test/e2e/` | Playwright end-to-end tests |
| `phpunit/` | PHPUnit tests |
| `tools/` | ESLint and webpack configuration |
| `guidelines/` | Coding, testing, and accessibility guidelines |
| `.claude/` | Claude Code configuration |
| `.github/` | GitHub workflows and configuration |

## Blocks

Blocks are in `src/blocks/`. Each block has:

- **block.json** — Block metadata and schema
- **edit.js** — Block editor component
- **save.js** — Block frontend rendering
- **render.php** — Server-side rendering (if dynamic)
- **style.scss** — Block styles
- **index.js** — Block registration

Blocks use `@wordpress/scripts` to build. See the [WordPress Block Development Handbook](https://developer.wordpress.org/block-editor/).

## Interactivity API

For interactive blocks, use the WordPress Interactivity API:

- **docs/INTERACTIVITY-AND-DATAVIEWS.md** — Detailed guide
- **data-wp-* directives** — Bind state and actions in HTML
- **@wordpress/interactivity** — Store, state, and actions
- **viewScript** in block.json — Load the interactive script

## Documentation

- [CONTRIBUTING.md](./CONTRIBUTING.md) — Contribution guidelines
- [AGENTS.md](./AGENTS.md) — Agent instructions and coding rules
- [.claude/README.md](./.claude/README.md) — Claude Code setup
- `guidelines/` — Accessibility, CSS, testing, and prompt guidelines
- `docs/` — Detailed guides (interactivity, etc.)

## CI/CD

GitHub Actions workflows run automatically on pull requests:

- **Linting:** JavaScript, CSS, PHP, Markdown, block.json
- **Tests:** Vitest, Playwright, PHPUnit, PHPStan
- **Build:** Verify the plugin builds and blocks are valid

All checks must pass before merging to `develop`.

## WordPress Coding Standards

This plugin follows the [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/):

- **PHP namespace:** `{{namespace}}` (prefix all functions, classes, and hooks)
- **Text domain:** `{{textdomain}}`
- **Constants:** Use `{{upper.namespace}}_` prefix
- **Nonces:** Escape output late, sanitize input early
- **Capabilities:** Always check user capabilities before actions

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
- **PHP version:** Ensure PHP {{requires_php}}+ is installed

For Playwright tests:
```bash
npm run env:start    # Start WordPress environment
npm run test:e2e     # Run tests
npm run env:stop     # Stop environment
```

## Getting Help

- **Issues:** Use templates from [lightspeedwp/.github](https://github.com/lightspeedwp/.github/tree/develop/.github/ISSUE_TEMPLATE)
- **Documentation:** See `guidelines/` and `docs/`
- **Agent instructions:** See [AGENTS.md](./AGENTS.md) and [.claude/README.md](./.claude/README.md)
- **WordPress Docs:** [developer.wordpress.org](https://developer.wordpress.org/)
