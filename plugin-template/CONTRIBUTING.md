---
title: Contributing to {{name}}
description: Guidelines for contributing to this WordPress block plugin
version: 1.0
---

# Contributing to {{name}}

Thank you for your interest in contributing to {{name}}! This is a WordPress block plugin generated from [lightspeedwp/block-plugin-scaffold](https://github.com/lightspeedwp/block-plugin-scaffold).

## Code of Conduct

This project adheres to the [LightSpeed Code of Conduct](https://github.com/lightspeedwp/.github/blob/develop/CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

---

## 🚀 Quick Start

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   composer install
   ```

3. **Read the guides:**
   - [DEVELOPMENT.md](./DEVELOPMENT.md) — Setup and workflow
   - [AGENTS.md](./AGENTS.md) — Agent instructions and standards
   - [guidelines/](./guidelines/) — Accessibility, CSS, testing, etc.

4. **Create a branch:**
   ```bash
   git checkout -b feat/my-feature
   ```

5. **Make changes, test, and submit a PR**

---

## Getting Started

### 1. Start with an Issue

- Use the [issue templates](https://github.com/lightspeedwp/.github/issues/new/choose) from the LightSpeed organisation
- Provide clear details: reproduction steps, expected behavior, actual behavior
- Reference relevant standards and documentation

### 2. Development Setup

**Prerequisites:**
- Node.js 24+
- npm 10+
- Composer 2+

**Installation:**
```bash
git clone <repository-url>
cd <repository-name>
npm install
composer install
npm start  # Watch mode for development
```

**Verify setup:**
```bash
npm run lint
npm test
```

### 3. Branching Strategy

**Format:** `{type}/{scope}-{title}`

**Examples:**
- `feat/slider-autoplay`
- `fix/block-registration`
- `docs/rest-api-setup`
- `test/accessibility-checks`

**Allowed types:** `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`

**Rules:**
- Always branch from `develop` or `main`
- Use lowercase kebab-case
- Never commit directly to `main`, `develop`, or `release/*` branches
- The pre-commit hook enforces this via `.claude/hooks/check-branch.mjs`

### 4. Coding Standards

- **PHP:** [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/)
- **JavaScript:** [Gutenberg Coding Guidelines](https://developer.wordpress.org/block-editor/contributors/code/coding-guidelines/)
- **CSS:** [BEM](https://bem.info/) methodology (`.block__element--modifier`)
- **REST API:** [WordPress REST API](https://developer.wordpress.org/rest-api/) standards
- **Blocks:** Use `block.json` metadata and register with `register_block_type_from_metadata()`
- **Accessibility:** WCAG 2.2 AA compliance (see `guidelines/accessibility-checklist.md`)
- **Translation:** Use `{{text_domain}}` text domain for all user-facing strings
- **Namespacing:** Prefix functions with `{{namespace}}_`, constants with `{{upper.namespace}}_`

---

## Before You Contribute

1. **Read the agent instructions:**
   See [AGENTS.md](./AGENTS.md) and [.claude/README.md](./.claude/README.md) for coding standards and agent rules that all contributions must follow.

2. **Follow the branching strategy** (see above)

3. **Add changelog entries:**
   - Every code change needs a `CHANGELOG.md` entry in [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) format
   - Add entries under `## [Unreleased]`
   - Format: Added, Changed, Deprecated, Removed, Fixed, Security
   - The pre-commit hook validates this

   **Example:**
   ```markdown
   ## [Unreleased]

   ### Added
   - New REST endpoint for plugin data

   ### Fixed
   - Block registration with Gutenberg 19+

   ### Changed
   - Minimum WordPress version now 6.4
   ```

---

## Testing Your Changes

Before submitting a pull request, run all relevant checks:

```bash
# All checks
npm run lint       # JavaScript, CSS, package.json, block.json
npm run build      # Build the plugin
npm test           # Run all tests

# Individual test suites
npm run test:unit  # Vitest unit tests
npm run test:e2e   # Playwright end-to-end tests
composer run lint  # PHP linting
composer run phpstan  # Static analysis
composer run test   # PHPUnit
```

**Coverage requirements:**
- Maintain or improve test coverage
- Add tests for all new features
- Document any untested changes

**Before committing:**
```bash
npm run format  # Auto-format code with Prettier
```

---

## Pull Requests

### Before Opening a PR

✅ Run all linters and tests  
✅ Add or update changelog entries  
✅ Document any breaking changes  
✅ Ensure branch name follows convention  
✅ Link related issues  
✅ Provide testing instructions  

### PR Template

This repository uses **LightSpeed organisation PR templates:**
- [PR Templates](https://github.com/lightspeedwp/.github/tree/develop/.github/PULL_REQUEST_TEMPLATE)
- Do not add local templates; use the org templates

### Submitting a PR

1. Push your branch to GitHub
2. Open a pull request against `develop` (the main working branch)
3. Use the appropriate PR template from lightspeedwp/.github
4. Link issues using `Closes #123` (for bugs/features) or `Relates to #456` (for dependencies)
5. Provide testing instructions for reviewers
6. Ensure all CI checks pass
7. Request review from maintainers

**Note:** Never close epic or parent issues with a PR — they track higher-level work.

### PR Guidelines

- Keep PRs focused on a single feature or bug fix
- Include all relevant test updates
- Update documentation if behavior changed
- Provide before/after examples if visual
- For block changes, show generated block output
- Document security or performance implications

---

## Repository Structure

```
{{slug}}/
├── {{slug}}.php              # Plugin header and bootstrap
├── package.json              # NPM dependencies and scripts
├── composer.json             # PHP dependencies
├── block.json                # Plugin manifest (if applicable)
├── inc/                      # PHP classes and functions
├── src/blocks/               # WordPress blocks
├── src/components/           # React components
├── src/hooks/                # React hooks
├── src/utils/                # Utilities and helpers
├── test/unit/                # Vitest unit tests
├── test/e2e/                 # Playwright end-to-end tests
├── phpunit/                  # PHPUnit tests
├── guidelines/               # Coding and contribution guidelines
├── docs/                     # Documentation
├── bin/                      # Node scripts
├── .github/                  # GitHub workflows
├── .agents/                  # Shared agent skills
├── .claude/                  # Claude Code configuration
├── DEVELOPMENT.md            # Development setup guide
├── AGENTS.md                 # Agent instructions
├── CONTRIBUTING.md           # This file
└── CHANGELOG.md              # Version history
```

---

## Standards and Guidelines

**Key Resources:**
- **Plugin Development:** See [AGENTS.md](./AGENTS.md) — architecture, hooks, security
- **REST API:** See [docs/](./docs/) for endpoint documentation
- **Block Development:** Use `block.json` metadata and render callbacks
- **WordPress Skills:** See `.claude/skills/` for WordPress-specific agent documentation
- **Guidelines:** See `guidelines/` for accessibility, CSS architecture, testing, etc.
- **LightSpeed Standards:** See [organisation repository](https://github.com/lightspeedwp/.github/tree/develop/instructions)

**When to Update Documentation:**
- Any user-facing change should update relevant docs
- Breaking changes must be documented
- New REST endpoints need schema and usage examples
- New blocks should include examples and patterns

---

## Security

If you discover a security vulnerability, please email the project maintainers privately instead of using the issue tracker.

---

## Questions or Issues?

- **GitHub Issues:** Use the [issue templates](https://github.com/lightspeedwp/.github/issues/new/choose) from lightspeedwp/.github
- **Documentation:** See `guidelines/`, `docs/`, and [DEVELOPMENT.md](./DEVELOPMENT.md)
- **Agent instructions:** See [AGENTS.md](./AGENTS.md) and [.claude/README.md](./.claude/README.md)
- **LightSpeed Org:** See [lightspeedwp/.github](https://github.com/lightspeedwp/.github)

---

## See Also

- [DEVELOPMENT.md](./DEVELOPMENT.md) — Local development setup
- [AGENTS.md](./AGENTS.md) — Agent instructions and coding rules
- [.claude/README.md](./.claude/README.md) — Claude Code configuration
- [LightSpeed Contributing Guide](https://github.com/lightspeedwp/.github/blob/develop/CONTRIBUTING.md) — Organisation guidelines
- [Block Plugin Scaffold](https://github.com/lightspeedwp/block-plugin-scaffold) — Generator and tooling

---

**Thank you for contributing to {{name}}! 🎉**
