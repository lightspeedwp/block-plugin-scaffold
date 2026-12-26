# GitHub Workflows: {{name}}

This folder contains GitHub Actions workflows that enforce code quality, run tests, and automate releases for the {{name}} plugin.

## Workflow Directory

Each workflow handles a specific phase of the development lifecycle:

| Workflow | Trigger | Purpose | Status badge |
| --- | --- | --- | --- |
| **ci.yml** | Push to `develop`; PR open/update | Runs linters, tests, and builds; gates PR merges | Required ✅ |
| **changelog.yml** | PR to `develop` | Validates changelog entry format and presence | Required ✅ |
| **release.yml** | Tag creation `v*` | Builds releases, creates GitHub Releases, publishes to WP.org | Conditional 🏷️ |

Legend:
- **Required ✅** — Must pass before merging PRs to `develop`
- **Conditional 🏷️** — Runs only on release tags

The plugin template inherits from the block-plugin-scaffold. Customise these workflows in your generated plugin if your project has specific CI/CD needs.

## CI/CD Gates (Required Workflows)

Before merging a pull request to `develop`, these workflows must pass:

### ci.yml
- **JavaScript linting** — ESLint checks formatting and code quality
- **CSS linting** — Stylelint ensures BEM naming and consistency
- **Build verification** — `@wordpress/scripts build` succeeds
- **Unit tests** — Vitest runs and passes coverage gate (80%)
- **End-to-end tests** — Playwright tests run against wp-env
- **PHP linting** — PHP_CodeSniffer against WordPress Coding Standards
- **Static analysis** — PHPStan level 6 (strict)
- **JSON validation** — Validates `block.json` and `package.json`
- **Markdown linting** — Markdownlint for documentation

**If the gate fails**: The PR is marked as requiring updates. Code changes must fix the failures; they cannot be ignored or overridden.

### changelog.yml
- **Changelog presence** — PR must have an entry in `CHANGELOG.md` under `## [Unreleased]`
- **Entry format** — Must follow [Keep a Changelog](https://keepachangelog.com) format

**If validation fails**: Add or fix the changelog entry and re-push.

## Conditional Workflows (Release Only)

These workflows trigger on semantic version tags (`v1.0.0`, `v1.0.1`, etc.):

### release.yml
Automated release pipeline:
1. Validates the commit on the tag
2. Runs full test suite (must pass)
3. Generates changelog from commits since last release
4. Creates a GitHub Release with the changelog
5. Publishes to WordPress.org (if configured)

**Prerequisites**: Tag must be on `main` and follow semantic versioning.

## Status Badges

Your README can include CI/CD status badges:

```markdown
[![CI](https://github.com/owner/{{slug}}/actions/workflows/ci.yml/badge.svg)](https://github.com/owner/{{slug}}/actions/workflows/ci.yml)
[![Changelog](https://github.com/owner/{{slug}}/actions/workflows/changelog.yml/badge.svg)](https://github.com/owner/{{slug}}/actions/workflows/changelog.yml)
```

Replace `owner` and `{{slug}}` with your repository values. Badges link to the workflow runs so contributors can see what's being checked.

## Running Workflows Locally

To test a workflow locally before pushing:

```bash
# Install act (GitHub Actions runner)
brew install act

# Run a specific workflow
act -j lint

# Run the full CI pipeline
act pull_request
```

See [act documentation](https://nektosact.com/) for more options.

## Troubleshooting Workflow Failures

### ci.yml fails

1. **Fix linting errors**:
   ```bash
   npm run format        # Auto-fix JavaScript/CSS/JSON
   npm run lint:fix      # Auto-fix ESLint
   composer run lint:fix # Auto-fix PHP
   ```

2. **Fix tests**:
   ```bash
   npm run test:unit       # Vitest unit tests
   npm run test:e2e        # Playwright (requires wp-env)
   composer run test       # PHPUnit
   ```

3. **Validate build**:
   ```bash
   npm run build
   npm run lint:json  # Validate block.json
   ```

Then push the fixes. The workflow will re-run automatically on push.

### changelog.yml fails

Add an entry to `CHANGELOG.md` under `## [Unreleased]`:

```markdown
## [Unreleased]

### Added
- New feature description

### Fixed
- Bug fix description
```

Follow [Keep a Changelog](https://keepachangelog.com) format. Then re-push.

### release.yml fails to publish

Check:
1. **Tag format**: Must be `v1.0.0` (semantic version)
2. **Tag location**: Must be on `main` branch
3. **Test suite**: Must pass on the tagged commit
4. **WordPress.org setup**: Check organisation secrets if deploy step fails

## Workflow Configuration Files

| File | Purpose |
| --- | --- |
| `.github/workflows/*.yml` | Workflow definitions |
| `package.json` / `composer.json` | Defines scripts that workflows run |
| `.eslintrc.json` / `.stylelintrc.json` | Linting rules |
| `phpcs.xml.dist` / `phpstan.neon` | PHP quality rules |
| `.wp-env.json` | WordPress environment for e2e tests |
| `CHANGELOG.md` | Release notes (auto-validated) |

## Customising Workflows for This Plugin

Generated plugins inherit workflows from the scaffold. To customise:

1. **Edit workflow files** — Modify `.github/workflows/*.yml` for plugin-specific needs
2. **Update CI scripts** — Change `package.json` and `composer.json` scripts that workflows call
3. **Adjust linting rules** — Modify `.eslintrc.json`, `.stylelintrc.json`, `phpcs.xml.dist`
4. **Add pre-commit hooks** — See `.husky/` for local validation before pushing

Document any plugin-specific CI/CD requirements in [CONTRIBUTING.md](../CONTRIBUTING.md).

## Pull Request Templates

This plugin inherits **pull request and issue templates from the LightSpeed organisation:**

- **PR Templates:** https://github.com/lightspeedwp/.github/tree/develop/.github/PULL_REQUEST_TEMPLATE
- **Issue Templates:** https://github.com/lightspeedwp/.github/tree/develop/.github/ISSUE_TEMPLATE

Do not add duplicate templates. Use the shared templates from `lightspeedwp/.github`.

## Related Documentation

- [.github/schemas/README.md](../schemas/README.md) — JSON schema files for validating configuration
- [AGENTS.md](../AGENTS.md) — Plugin-specific agent rules (extends organisation rules)
- [CLAUDE.md](../CLAUDE.md) — Project instructions for Claude Code agents
- [CONTRIBUTING.md](../CONTRIBUTING.md) — Contributor guidelines
- [../block-plugin-scaffold/.github/workflows/README.md](../../.github/workflows/README.md) — Scaffold workflows (reference)

## See Also

- **Status badges** — Copy-paste badges into this plugin's README
- **Release automation** — Tag-driven publishing to WordPress.org
- **Local testing** — Use `act` to test workflows before pushing
- **Branch naming** — The `.claude/hooks/check-branch.mjs` enforces valid branch names (read `.claude/hooks/README.md`)
