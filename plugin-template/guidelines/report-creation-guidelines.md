# Report Creation Guidelines

How to write audit, analysis and review reports that agents and people produce for {{name}}. Reports document findings from prompts and manual investigations, and become the basis for issues, pull requests and project tracking.

## Where Reports Live

Reports are repository tools, stored in `.github/reports/`. They are not part of the release (`.distignore` excludes them).

```text
.github/reports/
├── block-accessibility-audit.md                  single-report
├── {{slug}}-code-review.md                       single-report
├── 2026-01-15-interactivity-migration/           multi-part report (dated)
│   ├── 01-inventory-view-scripts.md
│   ├── 02-migration-log.md
│   └── 03-verification.md
├── examples/                                      reference reports
│   └── block-accessibility-audit-example.md
└── archived/                                      completed reports
    └── 2025-10-28-remove-jquery.md
```

- Use `kebab-case` file names.
- A multi-part report (from a multi-step prompt) is a folder dated `YYYY-MM-DD-name` with numbered parts.
- Use `.github/reports/examples/` for reference reports that show the expected format.
- Move a report to `archived/` when its work is merged and no longer active.

`.distignore` keeps reports out of the release.

## Front Matter

Every report begins with YAML front matter:

```yaml
---
title: Block accessibility audit
date: 2026-01-15
prompt: .github/prompts/block-accessibility-audit.md
status: draft            # draft, final, or archived
author: ashley@lightspeedwp.agency
---
```

**Fields:**
- `title` (required): The report's name.
- `date` (required): Today's date (ISO 8601: YYYY-MM-DD).
- `prompt` (required): The path to the prompt that generated this report (e.g., `.github/prompts/block-accessibility-audit.md`).
- `status` (required): `draft` (work in progress), `final` (complete and ready to act on), or `archived` (work is done).
- `author` (optional): Email of the agent or person who wrote the report.

## Report Sections

Write every report in this order:

### 1. Summary

**2–3 sentences on the overall result, then the 1–2 most urgent things to act on.**

Good summary:
> This audit found 8 accessibility gaps across 5 blocks. Three blocks have critical color contrast failures (P0). The slider and carousel blocks need keyboard navigation fixes (P1) before the next release. The rest are minor and can be deferred.

Avoid:
> Found 8 issues. Some are bad.

**Include counts:** "8 total findings: 2 P0, 3 P1, 2 P2, 1 P3" helps the team prioritize quickly.

### 2. Scope

**What was checked, what was not, and why. The branch or commit if applicable.**

```
## Scope

Checked:
- All 5 blocks in `src/blocks/` as of commit abc123def
- Block structure, editor controls and front-end rendering
- Keyboard navigation and screen reader output
- Color contrast and heading structure

Not checked (and why):
- Dynamic blocks that render from a custom post type (requires WordPress setup)
- Blocks in `/generated-plugins/` (those are generated, not source)
- Theme integration (this audit is block-specific only)

Branch: main (at abc123def)
Commit: abc123def "Add slider block"
```

### 3. Method

**The commands, tools, checklists and manual steps used. Cite the guidelines and skills.**

```
## Method

Tools:
- ESLint (via `npm run lint`), Stylelint (via `npm run lint:css`)
- Playwright end-to-end tests (via `npm run test:e2e`)
- axe-core accessibility scanner (runs in e2e tests)

Manual testing:
- Keyboard navigation (Tab, Shift+Tab, Arrow keys, Enter, Escape)
- Screen reader testing (VoiceOver on macOS, NVDA on Windows)

Checklists:
- guidelines/accessibility-checklist.md (WCAG 2.2 AA)
- guidelines/css-architecture.md (BEM naming and file organization)

Each block was tested in:
- WordPress block editor (insert, configure, save)
- Front end (mobile, tablet, desktop widths)
```

### 4. Findings

**Grouped by priority (P0 → P3), then by block name or category. Each finding is specific and actionable.**

#### Priority Levels

- **P0 (Blocks a release)**: Breaks functionality, is a security issue, or causes immediate user harm.
- **P1 (Fix this cycle)**: Significant bug or accessibility gap that affects a large group of users.
- **P2 (Fix soon)**: Minor bug, style inconsistency, or low-impact accessibility gap.
- **P3 (Nice to have)**: Improvement or polish; can be deferred indefinitely.

#### Finding Structure

Each finding should include:

1. **What is wrong** (the issue)
2. **Where** (file path and line number, or block name and control)
3. **Why it matters** (impact on users, accessibility, maintainability)
4. **Suggested fix** (concrete steps to resolve)

**Good finding:**

```
### P1: Slider block – No pause control for autoplay

**Location:** `src/blocks/slider/edit.js` line 42, `src/blocks/slider/render.php` line 18

**Issue:** The slider autoplays when it loads, but there is no way to pause it. Users with motion sensitivity cannot stop the animation; this violates WCAG 2.2 AA.

**Why it matters:** Autoplay without a pause control creates a barrier for users with vestibular disorders or motion sensitivity. It is a WCAG failure and excludes users.

**Suggested fix:**
1. Add a pause button control in the slider's render.php.
2. Add `prefers-reduced-motion` media query in `src/blocks/slider/style.scss` to disable autoplay by default for users who prefer reduced motion.
3. Test with the accessibility e2e test.
4. Update `test/e2e/blocks/slider.spec.js` to verify the pause button works.
```

**Avoid:**

```
### P1: Slider is broken
Issue: The slider does not work.
Fix: Make it work.
```

#### Presentation

Present findings as a table when there are many:

```
| Priority | Block | Issue | File | Line | Suggested Fix |
| --- | --- | --- | --- | --- | --- |
| P0 | Slider | No pause control | render.php | 18 | Add pause button, respect prefers-reduced-motion |
| P1 | Carousel | Tab order not logical | edit.js | 35 | Ensure nav buttons come before slides in DOM |
| P2 | Card | Icon alt text missing | index.js | 12 | Add `alt=""` to decorative SVGs or provide aria-label |
```

### 5. Next Steps

**Issues, pull requests, or other tasks that the findings lead to. Link by full URL if they exist.**

```
## Next Steps

1. Create issue: "Slider block: add pause control for autoplay" (P0)
2. Create issue: "Carousel block: fix keyboard navigation" (P1)
3. Create PR: "Add prefers-reduced-motion support" (affects all blocks with animations)
4. Update `test/e2e/accessibility.spec.js` to catch these issues earlier
5. Schedule a team training on WCAG 2.2 and CSS animation best practices

Owners:
- P0 issues: Assign to @team-member-name before next release
- P1 issues: Include in next sprint
- P2 issues: Backlog for future cycles
```

## Rules

### Accuracy and Completeness

- **Report what you checked; list what you couldn't.** If you could not run a check (e.g., e2e tests require wp-env which wasn't set up), list it as "not run" with the reason. Never report it as "passed".
- **Be specific about files and lines.** Not "there's a problem in the slider" but "line 42 in src/blocks/slider/edit.js".
- **Quote command output only as far as it supports a finding.** Don't paste entire logs; pull the relevant lines.
- **Link issues and PRs by full URL**, e.g. `https://github.com/lightspeedwp/{{slug}}/issues/42`.

### Scope and Limitations

- **Automated tools find ~30% of issues.** When you use linters or axe-core, state this clearly. Manual testing is required for accessibility.
- **Document any branch or environment assumptions.** If the report is on `develop`, say so. If you tested on `main`, note that.
- **Call out unfinished work.** If you found something but couldn't fully investigate it, report it as a P2 or P3 and explain why it needs follow-up.

### Maintenance

- **Keep reports short and skimmable.** A 50-line report with clear sections is better than a 200-line essay.
- **Use markdown formatting consistently.** Headings for sections, tables for many findings, code blocks for file paths and commands.
- **Archive reports when their work is done.** Move to `.github/reports/archived/` after the last related PR is merged.

## Example Report

See `.github/reports/examples/block-accessibility-audit-example.md` for a full reference report showing all sections and formatting.

## Common Report Types

### Code Review Report

```
---
title: Code review – block-plugin-scaffold/plugin-template
date: 2026-01-15
prompt: .github/prompts/{{slug}}-code-review.md
status: draft
---

## Summary

Found 3 linting failures and 1 type error. All are fixable in < 1 hour. The code is ready for review once these are resolved.

## Scope

Checked: All `.js`, `.ts`, `.scss` and `.php` files in src/ and inc/ as of commit abc123def.
Not checked: Generated files in build/.

## Method

- ESLint and Stylelint via `npm run lint`
- PHPCS via `composer run lint`
- PHPStan via `composer run phpstan`

## Findings

| Priority | Tool | Issue | File | Line | Fix |
| --- | --- | --- | --- | --- | --- |
| P0 | PHPStan | Undefined method | inc/MyClass.php | 42 | Add method to MyClass or check return type |
| P1 | ESLint | No semicolon | src/blocks/slider/edit.js | 18 | Add semicolon (run `npm run format` to fix) |
| P2 | Stylelint | Duplicate selector | src/scss/style.scss | 100 | Remove duplicate or combine rules |
| P2 | ESLint | Unused variable | src/utils/helpers.js | 5 | Remove `const unused = ...` |

## Next Steps

1. Run `npm run format` to fix ESLint issues
2. Fix PHPStan error on line 42 of inc/MyClass.php
3. Merge and deploy
```

### Accessibility Audit Report

```
---
title: Block accessibility audit
date: 2026-01-15
prompt: .github/prompts/block-accessibility-audit.md
status: final
---

## Summary

Audited 5 blocks. Found 8 accessibility issues: 2 P0 (critical), 3 P1 (should fix), 2 P2 (nice to fix), 1 P3 (defer).

**Most urgent:** Color contrast failures in Slider and Card blocks block release. Must fix before 2.0.0.

## Scope

Checked: All blocks in src/blocks/ using WCAG 2.2 AA criteria via axe-core and manual testing.
Not checked: Custom CSS outside guidelines/css-architecture.md.

## Method

- Automated: axe-core accessibility scanner in `npm run test:e2e`
- Manual: Keyboard navigation, screen reader testing (VoiceOver), 200% zoom testing
- Checklists: guidelines/accessibility-checklist.md

## Findings

[Table of 8 findings by priority, with specific locations and fixes]

## Next Steps

- Create GitHub issue "P0: Slider block color contrast" – assign to @dev-name
- Create GitHub issue "P0: Card block color contrast" – assign to @dev-name
- Include P1 issues in next sprint
- Run full accessibility test before 2.0.0 release
```
