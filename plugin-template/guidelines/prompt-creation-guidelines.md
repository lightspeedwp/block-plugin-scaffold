# Prompt Creation Guidelines

How to write a reusable prompt that an AI agent (Claude, Copilot, Gemini) can run independently, such as an audit of every block, a migration across the plugin, or a refactor of a specific feature.

## Where Prompts Live

Prompts are repository tools, stored in `.github/prompts/`. They are not part of the release (`.distignore` excludes them).

```text
.github/prompts/
├── block-accessibility-audit.md           single-file prompt
├── plugin-code-review.md                  single-file prompt
└── interactivity-migration/               multi-step prompt
    ├── 00-ORCHESTRATOR.md                 runs all steps in order
    ├── 01-inventory-view-scripts.md       step 1: find and list what needs changing
    └── 02-convert-to-stores.md            step 2: implement the conversion
```

- Use `kebab-case` file names.
- A multi-step prompt is a folder with `00-ORCHESTRATOR.md` and numbered step files.
- Each prompt is a Markdown file with YAML front matter.

## Front Matter

Every prompt begins with YAML front matter that describes it:

```yaml
---
title: Block accessibility audit
description: >
  Checks every block in src/blocks/ against WCAG 2.2 AA criteria and 
  guidelines/accessibility-checklist.md. Reports gaps by priority.
type: single          # single, orchestrator, or step
output: .github/reports/block-accessibility-audit.md
author: ashley@lightspeedwp.agency
date: 2026-01-15
---
```

**Fields:**
- `title` (required): The prompt's name, as it would appear in a list.
- `description` (required): 1–3 sentences on what the prompt does and what it checks for.
- `type` (required): `single` (a prompt that runs once), `orchestrator` (runs other steps in order), or `step` (a single step in a multi-step flow).
- `output` (required): The report file(s) this prompt produces, by path.
- `author` (optional): Email of the person who wrote or last updated the prompt.
- `date` (optional): Date the prompt was created or last updated (ISO 8601: YYYY-MM-DD).

## Sections

Write every prompt in this order:

### 1. Objective

**One or two sentences describing what the prompt achieves.**

> This prompt audits every block in `src/blocks/` against WCAG 2.2 AA criteria. It checks keyboard navigation, color contrast, heading structure and screen reader output, then produces a prioritised report of gaps.

### 2. Scope

**What the prompt reads, what it may not change, and any limitations.**

```
## Scope

This prompt reads:
- Every `.json` and `.js` file in `src/blocks/`
- `guidelines/accessibility-checklist.md`
- Existing report `.github/reports/block-accessibility-audit.md` (if it exists)

This prompt MUST NOT:
- Modify any source files
- Create or update issues or pull requests
- Run against a production WordPress install

Limitations:
- Automated checks (axe-core) find ~30% of issues; manual testing is required
- Checks only the block structure, not how the block is used in a page
```

### 3. Inputs

**What guidelines, skills, previous reports or external tools the prompt depends on.**

```
## Inputs

This prompt uses:
- guidelines/accessibility-checklist.md (WCAG 2.2 AA checklist for blocks)
- .agents/skills/validate/SKILL.md (file validation)
- Previous report: .github/reports/block-accessibility-audit.md (if one exists, skip blocks that have no changes)
```

Refer to skills and guidelines by path, not by copying them into the prompt. This keeps the prompt maintainable; if the guideline updates, the prompt uses the latest version.

### 4. Steps

**Numbered, specific steps that an agent can follow to completion. Include exact commands to run.**

```
## Steps

1. List all blocks in `src/blocks/`.
   Command: `find src/blocks -maxdepth 1 -type d -name '*' | grep -v node_modules | sort`

2. For each block, examine `block.json` and the edit view (from `index.js` or `edit.js`):
   - Check the accessibility checklist items that apply to this block type.
   - Run the block in the wp-env WordPress and test with the keyboard and a screen reader.
   - Note any gaps against the checklist.

3. For each block, run the e2e accessibility scan:
   Command: `npm run test:e2e -- test/e2e/accessibility.spec.js`

4. Produce a report (see Output section below).
```

Steps must be specific enough that an agent (or a person) can follow them without asking for clarification.

### 5. Output

**The report file(s) produced, its structure, and links to examples.**

```
## Output

Report path: `.github/reports/block-accessibility-audit.md`

Report structure (follows report-creation-guidelines.md):

- Front matter (title, date, status: draft)
- Summary: a few sentences on the result, and the 1–2 things to fix first
- Scope: what was checked, what was skipped (and why)
- Method: the commands and tools used
- Findings: grouped by block name, then by priority
  - P0 (blocks a release)
  - P1 (fix this cycle)
  - P2 (fix soon)
  - P3 (fix when convenient)
- Each finding: file, line number, what is wrong, why it matters, suggested fix
- Next steps: issues or pull requests to file for each finding

Example report: `.github/reports/examples/block-accessibility-audit-example.md`
```

### 6. Done When

**Checks that show the prompt ran to completion.**

```
## Done When

- Every block in `src/blocks/` has at least one row in the Findings section
- Findings are grouped by priority (P0 → P3)
- Each finding has a file path, line number and suggested fix
- The report front matter shows today's date and status: draft
- The report is in .github/reports/ and follows report-creation-guidelines.md
```

## Rules

### Constraints and Permissions

- **State clearly what the agent may and may not change.** A prompt that only audits must say "MUST NOT modify any source files". A prompt that refactors must say "May update `.js` files in `src/blocks/` only" and explain why.
- **Prompts cannot grant permission to push, publish, or message anyone.** The agent can propose changes in a report or draft pull request, but cannot merge, publish, or deploy.
- **A prompt that creates issues or PRs must ask the user for approval first.** It can draft them but not post them.

### Reusability

- **Refer to skills and guidelines by path.** Don't copy them into the prompt; link them instead. If the guideline updates, the prompt uses the latest version without editing.
- **Use {{mustache}} variables for plugin-specific names** (block slug, namespace, etc.), so the prompt works in generated plugins.
- **Be specific about file locations and commands.** "Audit the CSS" is too vague; "Check every `.scss` file in `src/scss/` and `src/blocks/*/` against guidelines/css-architecture.md" is actionable.

### Structure and Tone

- **Keep the prompt focused.** A single audit or migration is better than "do everything". If the work spans multiple areas, split it into multi-step prompts.
- **Use active voice and imperative mood.** "Find every block" not "blocks should be found".
- **Include examples when the task is complex.** Show what a good audit entry or refactored function looks like.

## Example: Single-File Prompt

```markdown
---
title: Plugin code quality review
description: >
  Runs ESLint, PHPCS, and PHPStan on {{name}}, reports all failures 
  with suggested fixes.
type: single
output: .github/reports/{{slug}}-code-review.md
author: ashley@lightspeedwp.agency
date: 2026-01-15
---

## Objective

This prompt runs static analysis on {{name}} (linting, code sniffs, type checking) and produces a report of all failures, grouped by severity and tool.

## Scope

This prompt reads:
- All `.js`, `.jsx`, `.ts`, `.tsx`, `.scss` files in `src/`
- All `.php` files in `inc/`
- Configuration files: `package.json`, `block.json`, `phpcs.xml.dist`, `phpstan.neon`, `.stylelintrc.js`

This prompt MUST NOT:
- Modify any source files (this is a report-only audit)

## Inputs

This prompt uses:
- `.agents/skills/validate/SKILL.md` (linting and validation)
- Root `AGENTS.md` (coding standards and rules)
- Existing report (if present, to compare and highlight new issues)

## Steps

1. Run the linters:
   ```bash
   npm run lint
   composer run lint
   composer run phpstan
   ```

2. Parse the output and sort findings by tool and severity.

3. For each finding, determine priority:
   - P0: Breaks the build or is a security issue
   - P1: Code quality or performance issue
   - P2: Style or convention violation

4. Produce the report (see Output).

## Output

Report path: `.github/reports/{{slug}}-code-review.md`

Structure:
- Summary (count of P0/P1/P2 issues, top 3 things to fix)
- Scope (what was checked, tools and versions)
- Findings table: priority, tool, file, line, issue, suggested fix
- Next steps (issues or PRs to track fixes)

## Done When

- All linter output has been parsed and reported
- Findings are sorted by priority and tool
- Each finding includes a file, line number and suggested fix
- Report is saved to .github/reports/{{slug}}-code-review.md
```

## Example: Multi-Step Prompt

The orchestrator (`00-ORCHESTRATOR.md`) lists the steps and runs them in order. Each step is numbered and can reference earlier steps' output.

```markdown
---
title: Migrate blocks to the Interactivity API
description: >
  Converts blocks that use custom JavaScript (jQuery, vanilla JS) 
  to use the WordPress Interactivity API, with stores for state 
  and data-wp-* directives for templating.
type: orchestrator
output: .github/reports/2026-01-15-interactivity-migration/
author: ashley@lightspeedwp.agency
---

## Objective

This multi-step prompt migrates {{name}}'s blocks from custom JavaScript to the WordPress Interactivity API. It inventories what needs changing, then implements the migration block by block.

## Steps

1. **01-inventory-view-scripts.md** — Find all blocks with custom JavaScript and document the state, event handlers, and DOM interactions each one needs.

2. **02-convert-to-stores.md** — Convert custom JavaScript to use `@wordpress/interactivity` stores, state and directives (data-wp-*).

3. **03-remove-view-scripts.md** — Remove old JavaScript files and update `block.json` to use `viewScriptModule` instead of `viewScript`.

## Output

Multi-part report in `.github/reports/2026-01-15-interactivity-migration/`:
- `01-inventory.md` — List of blocks, their state/handlers, estimated effort
- `02-migration-log.md` — Block-by-block migration work and testing notes
- `03-verification.md` — Before/after comparison, testing results

## Done When

- All blocks have been inventoried and prioritised
- All migration work is complete and tested
- Each block's tests still pass and cover the new Interactivity API code
```

## Maintaining Prompts

- **Update a prompt when its scope or steps change.** Bump the `date` field.
- **Archive completed prompts** by moving the prompt file to `.github/prompts/archived/` after the work is merged.
- **Link to prompts in issues and PRs** so the team knows what guidance to follow.
