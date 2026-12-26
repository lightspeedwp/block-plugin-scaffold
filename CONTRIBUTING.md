---
file_type: documentation
title: Contributing Guidelines
description: Contribution guidelines for the Block Plugin Scaffold repository
version: 1.0
last_updated: 2026-12-26
owners:
  - LightSpeed Team
tags:
  - contributing
  - guidelines
  - scaffold
  - block-plugins
  - workflow
  - standards
---

# Contributing to Block Plugin Scaffold

Thank you for your interest in contributing to the Block Plugin Scaffold! This repository provides the tooling and templates for generating WordPress block plugins. We welcome contributions to the scaffold, the plugin template, the MCP generation tooling, and the agent tooling.

## 🚀 Quick Start (TL;DR)

1. **Fork & Clone:** Fork this repo and clone it locally
2. **Install:** `npm install` and optionally `npm run sync:agent-skills`
3. **Branch:** Create a branch with format `{type}/{scope}-{title}` (e.g., `feat/mcp-schema-generation`)
4. **Code & Test:** Follow coding standards, run `npm run lint` and `npm test`
5. **Commit & Push:** Use clear commit messages with the LightSpeed conventions
6. **PR:** Open a pull request, link the issue, and provide testing instructions

For details, see the full guidelines below and the [Documentation Index](docs/README.md).

---

## Getting Started

### 1. Start with a GitHub Issue

- Select the correct [issue template](https://github.com/lightspeedwp/block-plugin-scaffold/issues/new/choose) for your contribution type (bug, feature, documentation, etc.)
- Provide thorough details:
  - **For bugs:** reproduction steps, expected vs actual behavior, screenshots, error logs, environment details
  - **For features/enhancements:** describe the problem, proposed solution, examples, and impact
  - **For documentation:** explain what's unclear or what's missing
- Reference relevant docs or standards: [Coding Standards](./docs/CODING_STANDARDS.md), [Generator Documentation](./docs/GENERATOR.md), [MCP Plugin Generation](./docs/MCP-PLUGIN-GENERATION.md)
- Well-formed issues using the right template are automatically labelled and routed

### 2. Branching & Development

**Branch Naming Format:**

```
{type}/{scope}-{short-title}
```

**Examples:**
- `feat/mcp-command-generation`
- `fix/mustache-schema-escaping`
- `docs/mcp-generation-guide`
- `chore/deps-2026-01`
- `test/mcp-output-validation`

**Allowed Prefixes:**
`feat/`, `fix/`, `docs/`, `chore/`, `build/`, `refactor/`, `test/`, `perf/`, `ci/`, `release/`, `hotfix/`, `design/`, `research/`

**Rules:**
- Always branch from `develop` (the main working branch)
- Use lowercase kebab-case for branch names
- Never commit directly to `main`, `develop` or `release/*` branches
- The pre-commit hook enforces this via `.claude/hooks/check-branch.mjs`

### 3. Working on the Scaffold

The scaffold has four main areas:

| Area | Contents | Purpose |
| --- | --- | --- |
| `plugin-template/` | The source of generated plugins | Edit here for all plugin-related files; contains mustache placeholders |
| `scripts/` | Generator & tooling (TypeScript) | Generate plugins, validate output, sync agent skills |
| `scripts/mcp/` | MCP generation tooling (TypeScript/ESM) | Generate WordPress.org MCP plugin definitions |
| `.github/` | Agents, workflows & instructions | Agent tooling, automations, and development guidance |

**Key Rules:**

- **All plugin files go in `plugin-template/`** – the generator copies only this folder
- **Use mustache variables** – placeholders like `{{slug}}`, `{{name}}`, `{{namespace}}` are replaced during generation
- **Document unrendered paths** – add paths to `.mustacheignore` for files with conflicting template syntax (GitHub Actions, Spec Kit commands, vendored skills, MCP manifests)
- **Never edit generated files** – the `generated-plugins/` and `generated-mcp-plugins/` directories are for testing only
- **Agent skills are vendored** – refresh with `npm run sync:agent-skills`, never edit directly
- **MCP tooling is TypeScript/ESM** – run directly on Node 24.18+, tested with Vitest (`npm run test:mcp`)

### 4. Coding Standards

- **PHP:** Follow [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/)
- **JavaScript:** Follow [Gutenberg Coding Guidelines](https://developer.wordpress.org/block-editor/contributors/code/coding-guidelines/)
- **CSS:** Use [BEM](https://bem.info/) methodology (`.block__element--modifier`)
- **Commits:** Use clear, descriptive messages with conventional commit format
- **TypeScript:** Use for all `scripts/` and `scripts/mcp/` tooling; runs directly on Node 24.18+
- **REST API:** Follow [WordPress REST API standards](https://developer.wordpress.org/rest-api/)
- **Translation:** Every user-facing string uses the `{{textdomain}}` text domain

### 5. Before Opening a Pull Request

**Run all checks:**

```bash
npm run lint                 # JavaScript, CSS, package.json, schema files
npm test                     # Jest test suite for scripts
npm run test:mcp             # Vitest for MCP generation tooling
npm run build                # Build the generator output
npm run build:mcp            # Build MCP plugin manifests
```

**Optional: Test plugin generation:**

```bash
npm run agent:generate                # Interactive plugin generation UI
# OR
node scripts/generate-plugin.js \
  --slug my-plugin \
  --name "My Plugin" \
  --author "Your Name" \
  --namespace "My_Plugin" \
  --plugin_uri "https://example.com/my-plugin"
```

**Optional: Test MCP generation:**

```bash
npm run build:mcp                     # Generate MCP plugin manifests
# Review generated-mcp-plugins/
```

---

## Pull Requests

### Template

Use the [default PR template](https://github.com/lightspeedwp/block-plugin-scaffold/blob/develop/.github/PULL_REQUEST_TEMPLATE.md) with:

- **Clear title** describing what changed (e.g., "Add plugin.json auto-generation for MCP")
- **Description** of the change and why it matters
- **Link to the issue** using GitHub's "Linked issues" section
- **Testing instructions** (especially for generator or template changes)
- **Any breaking changes** clearly documented

### Linking Issues

Use closing keywords for work-items and features:
- `Closes #123` – for bug fixes, features, and tasks
- `Relates to #456` – for dependencies or references

**Never close epics or parent issues with a PR** – they track higher-level work and should close only when all child issues are complete.

### PR Guidelines

- Keep PRs focused on a single feature or bug fix
- Include all relevant test updates
- Update documentation if needed
- Ensure all checks pass before requesting review
- Link to any generated examples or test results
- For template changes, include before/after examples

---

## Testing

### Unit Tests (Generator Scripts)

```bash
npm test                    # Run all Jest tests
npm test -- --watch        # Watch mode for development
npm test -- --coverage     # Coverage report (80% enforced)
```

### MCP Generation Tests

```bash
npm run test:mcp                       # Run Vitest suite
npm run test:mcp -- --coverage         # With coverage (80% enforced)
npm run test:mcp -- --watch            # Watch mode
```

**Test Coverage Requirements:**
- Scripts: 80% minimum enforced
- MCP tooling: 80% minimum enforced
- Tests live in `scripts/__tests__/` and `scripts/mcp/__tests__/`

### Plugin Generation Tests

```bash
# Generate a test plugin
npm run agent:generate

# OR command-line generation
node scripts/generate-plugin.js \
  --slug test-plugin \
  --name "Test Plugin" \
  --author "Your Name" \
  --namespace "Test_Plugin" \
  --plugin_uri "https://example.com/test-plugin"

# Verify the output
cd generated-plugins/test-plugin
npm install && composer install && npm run build
npm test  # Run the generated plugin's tests
```

### MCP Plugin Tests

```bash
# Generate MCP plugin manifests
npm run build:mcp

# Verify MCP output
ls generated-mcp-plugins/
# Check plugin.json structure and schema compliance
```

---

## Standards & Best Practices

### Plugin Template Mustache Variables

Common placeholders (see [GENERATOR.md](docs/GENERATOR.md) for complete list):

| Variable | Usage | Example |
| --- | --- | --- |
| `{{slug}}` | Plugin folder name & text domain | `my-plugin` |
| `{{name}}` | Plugin display name | `My Plugin` |
| `{{namespace}}` | PHP namespace & constant prefix | `My_Plugin`, `MY_PLUGIN` |
| `{{author}}` | Author name | `Your Name` |
| `{{author_uri}}` | Author website | `https://example.com` |
| `{{plugin_uri}}` | Plugin homepage | `https://example.com/my-plugin` |
| `{{description}}` | Short description | `A powerful block plugin` |
| `{{requires_wp}}` | Minimum WordPress version | `6.4` |
| `{{requires_php}}` | Minimum PHP version | `8.1` |
| `{{license}}` | License type | `GPL-3.0-or-later` |
| `{{textdomain}}` | Translation text domain | `my-plugin` |

### MCP Generation

For MCP plugin generation:
- Generated plugins must validate against the MCP schema
- Commands, resources and tools are defined in `plugin-template/`
- The generator creates `plugin.json` from template metadata
- Never manually edit generated MCP manifests

### Documentation

- **Functions & Classes:** JSDoc for JavaScript, PHPDoc for PHP
- **Complex Logic:** Inline comments explaining the "why"
- **Template Changes:** Document in [GENERATOR.md](docs/GENERATOR.md)
- **MCP Changes:** Document in [MCP-PLUGIN-GENERATION.md](docs/MCP-PLUGIN-GENERATION.md)
- **Breaking Changes:** Clearly document what changed and migration steps

### Security

- Sanitize and validate all plugin generation inputs
- Never allow arbitrary PHP execution through template variables
- Escape all plugin output strings
- Follow WordPress security best practices (nonces, capabilities, sanitization)
- Use proper permission callbacks for REST endpoints
- Never store sensitive data unencrypted

---

## Development Setup

### Prerequisites

- Node.js 24.18+ (for type-stripped TypeScript)
- npm 10+
- Composer 2+
- Git

### Quick Setup

```bash
git clone https://github.com/lightspeedwp/block-plugin-scaffold.git
cd block-plugin-scaffold
npm install
npm run sync:agent-skills  # Optional: sync vendored WordPress skills
```

### Common Commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Lint all code (JS, CSS, JSON, schema) |
| `npm test` | Run Jest unit tests for scripts |
| `npm run test:mcp` | Run Vitest for MCP generation tooling |
| `npm run build` | Build plugin template for distribution |
| `npm run build:mcp` | Build MCP plugin manifests |
| `npm run agent:generate` | Interactive plugin generation UI |
| `npm run sync:agent-skills` | Refresh vendored WordPress skills |

---

## Repository Structure

```
block-plugin-scaffold/
├── plugin-template/              # 👈 Edit plugin files here
│   ├── {{slug}}.php              # Plugin header & bootstrap
│   ├── inc/
│   ├── src/blocks/, src/hooks/
│   ├── test/, phpunit/
│   ├── .mustacheignore
│   ├── plugin.json               # MCP manifest template
│   ├── CONTRIBUTING.md           # Template-specific guidelines
│   └── README.md
├── scripts/                      # TypeScript generators & tooling
│   ├── generate-plugin.js
│   ├── sync-agent-skills.ts
│   ├── __tests__/
│   └── agent-skills.json
├── scripts/mcp/                  # MCP generation (TypeScript/ESM)
│   ├── index.mts
│   ├── __tests__/
│   └── utils/
├── .github/
│   ├── agents/                   # Agent specs and implementations
│   ├── workflows/                # CI/CD automation
│   └── instructions/             # Agent & contributor guidance
├── docs/
│   ├── GENERATOR.md
│   ├── MCP-PLUGIN-GENERATION.md
│   ├── CODING_STANDARDS.md
│   └── README.md
├── tests/                        # Fixtures for tooling tests
├── CHANGELOG.md
└── README.md
```

---

## Review & Merge

- PRs are reviewed by maintainers and may be reviewed by agents (Copilot, Claude)
- Respond to feedback and make requested changes
- Only maintainers can approve and merge PRs
- All CI checks must pass before merging
- Once approved, the PR is merged into `develop`

---

## Additional Guidelines

### VS Code Setup

Ensure you have:
- Recommended extensions from `.vscode/extensions.json`
- Workspace settings from `.vscode/settings.json` (includes ESLint, Prettier, WordPress snippets)
- Format-on-save enabled

### Automation & Labels

- Ensure your issue/PR complies with org automation governance
- Use correct labels and issue types (automatically applied by templates)
- For governance updates, add entries to `GOVERNANCE_REVISION_LOG.md`

### Changelog

Add an entry under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md) for:
- New generator features
- Bug fixes in tooling or templates
- Changes to plugin template defaults
- MCP generation updates
- Schema updates or breaking changes

Format: [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)

**Example:**
```markdown
## [Unreleased]

### Added
- New MCP plugin generation for WordPress.org distribution

### Fixed
- Mustache escaping for Spec Kit workflow files

### Changed
- Updated block registration for Gutenberg 19+

### Deprecated
- Support for PHP 8.0 (now require 8.1+)
```

---

## Security

If you discover a security vulnerability, please email `security@lightspeedwp.com` instead of using the issue tracker.

---

## License

By contributing to this project, you agree that your contributions will be licensed under the GPL-3.0-or-later license. See [LICENSE](LICENSE).

---

## References

- [LightSpeed Contributing Guidelines](https://github.com/lightspeedwp/.github/blob/develop/CONTRIBUTING.md)
- [Generator Documentation](docs/GENERATOR.md)
- [MCP Plugin Generation](docs/MCP-PLUGIN-GENERATION.md)
- [Coding Standards](docs/CODING_STANDARDS.md)
- [Plugin Template CONTRIBUTING.md](plugin-template/CONTRIBUTING.md)
- [CHANGELOG.md](CHANGELOG.md)

---

Maintained with ❤️ by the LightSpeed Team

Thank you for helping improve the Block Plugin Scaffold! 🎉
