# {{name}} Guidelines

The coding standards and best practices that everyone working on {{name}}—developers and AI agents—should follow. The root [AGENTS.md](../AGENTS.md) and the LightSpeed organisation rules come first; these guidelines add the detail for {{name}}-specific development.

## Contents

| Guide | Covers |
| --- | --- |
| [CSS architecture](css-architecture.md) | Where styles live, BEM class names, theme.json presets, responsive design |
| [Accessibility checklist](accessibility-checklist.md) | WCAG 2.2 AA compliance for blocks in the editor and on the front end |
| [Testing strategy](testing-strategy.md) | JavaScript unit tests (Vitest), PHP unit tests (PHPUnit), end-to-end tests (Playwright), and coverage standards |
| [Prompt creation](prompt-creation-guidelines.md) | How to write reusable prompts that AI agents can run again later |
| [Report creation](report-creation-guidelines.md) | How to write audit and analysis reports that teams can act on |

## Quick Start

- **Making changes?** Run `npm run lint`, `composer run lint` and `npm test` before committing.
- **Need to test?** See `testing-strategy.md` for how to run Vitest, PHPUnit and Playwright.
- **Adding a new block?** Check `accessibility-checklist.md` before you finish.
- **Writing styles?** See `css-architecture.md` for where code goes and how to name classes.
- **Creating a prompt or audit?** See `prompt-creation-guidelines.md` and `report-creation-guidelines.md`.

## Standards

### Accessibility

{{name}} targets [WCAG 2.2 level AA](https://www.w3.org/TR/WCAG22/) in the block editor and on the front end.

- See `accessibility-checklist.md` for WCAG 2.2 AA requirements and testing procedures.
- Run automated accessibility tests: `npm run test:e2e -- test/e2e/accessibility.spec.js`.
- Manual testing with keyboard and screen reader is required; automated tools find ~30% of issues.

### CSS and Styling

Style files are organized by layer, and class names follow BEM conventions. Theme.json presets take precedence over custom CSS.

- Global and shared styles in `src/scss/`; block-specific styles in `src/blocks/<block>/`.
- Class names: `.wp-block-{{slug}}-blockname__element--modifier` for blocks, `.{{namespace}}-component__element` for shared components.
- Prefer `var(--wp--preset--...)` custom properties from `theme.json` over fixed values.

See `css-architecture.md` for detailed rules, file organization and BEM examples.

### Testing

All changes must have tests covering the happy path, edge cases, errors the user sees, and security (nonces, escaping, capabilities).

- **JavaScript unit tests** (`npm run test:unit`): test utilities, hooks and components in isolation, 80% coverage minimum.
- **PHP unit tests** (`composer run test`): test classes and helpers in `inc/`, with WordPress functions stubbed, no database needed.
- **End-to-end tests** (`npm run test:e2e`): test blocks in the editor and on the front end, in a real WordPress.
- **Accessibility tests** (part of e2e): test WCAG 2.2 AA compliance.

See `testing-strategy.md` for coverage requirements, what to test, and how to write each kind of test.

### Prompts and Reports

Reusable prompts live in `.github/prompts/` and produce reports in `.github/reports/`.

- **Prompts** guide AI agents through audits, migrations or refactors. They are instructions; they cannot change source files or push commits.
- **Reports** document findings from prompts. They are structured (front matter, summary, scope, method, findings by priority, next steps) and actionable.

See `prompt-creation-guidelines.md` and `report-creation-guidelines.md` for structure, examples and best practices.

## See Also

- [AGENTS.md](../AGENTS.md) — Agent instructions and coding rules specific to {{name}}
- [CHANGELOG.md](../CHANGELOG.md) — Version history and changes
- [LightSpeed AGENTS.md](https://github.com/lightspeedwp/.github/blob/develop/AGENTS.md) — Organisation-wide agent rules
- [LightSpeed Coding Standards](https://github.com/lightspeedwp/.github/blob/develop/.github/instructions/coding-standards.instructions.md) — Unified standards across all LightSpeed projects
