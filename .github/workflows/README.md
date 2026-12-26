# GitHub Workflows

This folder contains GitHub Actions workflows that enforce code quality, run tests, and automate releases for the block-plugin-scaffold and generated plugins.

## Workflow Directory

Each workflow handles a specific phase of the development lifecycle:

| Workflow | Trigger | Purpose | Status badge |
| --- | --- | --- | --- |
| **ci-cd.yml** | Push to `develop`; PR open/update | Runs linters, tests, and builds; gates PR merges | Required ✅ |
| **code-quality.yml** | Same as ci-cd.yml | Deep code analysis (ESLint, PHPStan, PHP_CodeSniffer) | Required ✅ |
| **performance.yml** | PR to `develop` | Measures Core Web Vitals and Lighthouse scores | Informational ℹ️ |
| **i18n.yml** | Push to `develop` | Extracts translation strings into POT files | Informational ℹ️ |
| **deploy-wporg.yml** | Tag creation `v*` | Publishes releases to WordPress.org plugin directory | Conditional 🏷️ |
| **release.yml** | Tag creation `v*` | Builds releases, creates GitHub Releases, publishes to WP.org | Conditional 🏷️ |
| **agent-workflow.yml** | Manual trigger | Runs agent-driven code improvements and validations | Optional ⚙️ |

Legend:
- **Required ✅** — Must pass before merging PRs to `develop`
- **Informational ℹ️** — Runs but does not block merges; shows metrics
- **Conditional 🏷️** — Runs only on release tags
- **Optional ⚙️** — Manual trigger, not part of standard CI/CD

## CI/CD Gates (Required Workflows)

Before merging a pull request to `develop`, these workflows must pass:

### ci-cd.yml
- **JavaScript linting** — ESLint checks formatting and code quality
- **CSS linting** — Stylelint ensures BEM naming and consistency
- **Build verification** — `@wordpress/scripts build` succeeds
- **Unit tests** — Vitest runs and passes coverage gate (80%)
- **JSON validation** — Validates `block.json` and `package.json`

### code-quality.yml
- **PHP linting** — PHP_CodeSniffer against WordPress Coding Standards
- **Static analysis** — PHPStan level 6 (strict)
- **JavaScript deep analysis** — ESLint with stricter config
- **Markdown linting** — Markdownlint for documentation

**If either gate fails**: The PR is marked as requiring updates. Code changes must fix the failures; they cannot be ignored or overridden.

## Informational Workflows (Visible but Not Blocking)

### performance.yml
Runs Lighthouse and measures Core Web Vitals on plugin pages:
- **LCP** (Largest Contentful Paint) — Page load performance
- **INP** (Interaction to Next Paint) — Responsiveness
- **CLS** (Cumulative Layout Shift) — Visual stability

Results are posted as PR comments but don't block merging. Use them to track performance trends over time.

### i18n.yml
Extracts user-facing strings and updates the POT translation template file:
- Runs on every push to `develop`
- Updates `.pot` and language files
- Commits changes if strings changed

Useful for translation workflows and maintaining POT file freshness.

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

### deploy-wporg.yml
Publishes the plugin to the WordPress.org plugin directory:
- Builds the plugin distribution ZIP
- Verifies it passes Plugin Check (PCP)
- Uploads to WordPress.org SVN repository

**Prerequisites**: Plugin must be listed on WordPress.org; `deploy-wporg.yml` needs organisation secrets for SVN access.

## Status Badges

Generated plugins include badges showing CI/CD status in their README:

```markdown
[![CI/CD](https://github.com/owner/plugin/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/owner/plugin/actions/workflows/ci-cd.yml)
[![Code Quality](https://github.com/owner/plugin/actions/workflows/code-quality.yml/badge.svg)](https://github.com/owner/plugin/actions/workflows/code-quality.yml)
```

Badges link to the workflow runs so contributors can see what's being checked.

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

### ci-cd or code-quality fails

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

4. **Check changelog**:
   - Add an entry to `CHANGELOG.md` under `## [Unreleased]`
   - Follow [Keep a Changelog](https://keepachangelog.com) format

Then push the fixes. The workflow will re-run automatically on push.

### performance.yml shows regressions

Performance metrics are informational; they don't block merges. To investigate:

1. Click the workflow badge in the PR
2. Review Lighthouse scores and Core Web Vitals
3. If significant regression: optimise the code and re-push
4. Performance improvements are welcome but not mandatory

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

## Pull Request Templates

This repository inherits **pull request and issue templates from the LightSpeed organisation:**

- **PR Templates:** https://github.com/lightspeedwp/.github/tree/develop/.github/PULL_REQUEST_TEMPLATE
- **Issue Templates:** https://github.com/lightspeedwp/.github/tree/develop/.github/ISSUE_TEMPLATE

Do not add duplicate templates to this repository. All projects in the organisation use the shared templates from `lightspeedwp/.github`.

## Generated Plugins

When a plugin is generated from this scaffold:

1. All workflows are copied to `plugin-template/.github/workflows/`
2. Workflow names are templated with `{{name}}` for the plugin name
3. Generated plugins inherit the same CI/CD gates and release automation
4. Customisations to workflows should happen in the generated plugin, not the scaffold

## Related Documentation

- [.github/schemas/README.md](../schemas/README.md) — JSON schema files for validating configuration
- [AGENTS.md](../AGENTS.md) — LightSpeed organisation rules (read this first)
- [CLAUDE.md](../CLAUDE.md) — Project-specific agent instructions
- [CONTRIBUTING.md](../CONTRIBUTING.md) — Contributor guidelines
- [plugin-template/AGENTS.md](../plugin-template/AGENTS.md) — Generated plugin agent rules

## See Also

- **Status badges** — Copy-paste badges into generated plugin READMEs
- **Performance monitoring** — Track metrics over time via badge links
- **Release automation** — Tag-driven publishing to WordPress.org
- **Local testing** — Use `act` to test workflows before pushing
