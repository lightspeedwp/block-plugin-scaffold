# Contributing to Block Plugin Scaffold

Thank you for your interest in contributing to the block-plugin-scaffold! This generator creates WordPress block plugins with modern tooling and best practices.

## Code of Conduct

This project adheres to the [LightSpeed Code of Conduct](https://github.com/lightspeedwp/.github/blob/develop/CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/lightspeedwp/block-plugin-scaffold.git
   cd block-plugin-scaffold
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Read the development guide:**
   See [DEVELOPMENT.md](./DEVELOPMENT.md) for setup and workflow instructions.

## Before You Contribute

1. **Read the agent instructions:**
   See [AGENTS.md](./AGENTS.md) and [.claude/README.md](./.claude/README.md) for coding standards and agent rules that all contributions must follow.

2. **Follow the branching strategy:**
   - Branch names: `{type}/{scope}-{title}` (e.g., `feat/multi-block-support`)
   - Allowed types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`
   - Never commit to `main`, `develop`, or `release/*`
   - See `.claude/hooks/check-branch.mjs` for validation

3. **Add changelog entries:**
   - Every code change needs a `CHANGELOG.md` entry in Keep a Changelog 1.1.0 format
   - Add entries under `## [Unreleased]`
   - See the pre-commit hook for validation

## Pull Request Templates

This repository inherits **issue and PR templates from the LightSpeed organisation:**

- **PR Templates:** https://github.com/lightspeedwp/.github/tree/develop/.github/PULL_REQUEST_TEMPLATE
- **Issue Templates:** https://github.com/lightspeedwp/.github/tree/develop/.github/ISSUE_TEMPLATE

Do not add duplicate templates to this repository. All projects in the organisation use the shared templates from `lightspeedwp/.github`.

## Standards and Guidelines

- **Coding Standards:** [.github/instructions/coding-standards.instructions.md](https://github.com/lightspeedwp/.github/blob/develop/.github/instructions/coding-standards.instructions.md)
- **Linting Standards:** [.github/instructions/linting.instructions.md](https://github.com/lightspeedwp/.github/blob/develop/.github/instructions/linting.instructions.md)
- **WordPress Coding Standards:** See `phpcs.xml.dist` for PHP coding standards

## Testing Your Changes

Before submitting a pull request:

```bash
npm run lint       # Lint JavaScript, CSS, and configuration files
npm run build      # Build the plugin template
npm run test       # Run all tests
```

## Submitting a Pull Request

1. Push your branch to GitHub
2. Open a pull request against `develop`
3. Use the appropriate PR template from lightspeedwp/.github
4. Link any related issues
5. Ensure all checks pass
6. Request review from maintainers

## Questions or Issues?

- **GitHub Issues:** Use the issue templates from lightspeedwp/.github
- **Discussions:** GitHub Discussions (if enabled)
- **Documentation:** See [docs/](./docs/) for detailed guides

## See Also

- [DEVELOPMENT.md](./DEVELOPMENT.md) — Local development setup
- [AGENTS.md](./AGENTS.md) — Agent instructions and coding rules
- [.claude/README.md](./.claude/README.md) — Claude Code configuration
- [LightSpeed Contributing Guide](https://github.com/lightspeedwp/.github/blob/develop/CONTRIBUTING.md)
