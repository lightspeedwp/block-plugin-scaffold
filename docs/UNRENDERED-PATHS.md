# Unrendered Paths in Plugin Generation

## Overview

When generating a plugin from the scaffold, the generator processes Mustache template variables (`{{placeholder}}`) in most files. However, certain paths contain code or configurations that have their own template syntax that should not be interfered with.

## What Are Unrendered Paths?

Unrendered paths are directories and files that are **copied without Mustache rendering**. This is essential for:

- **GitHub Actions workflows** (`.github/workflows/`) — Use `${{ }}` syntax for GitHub Actions expressions
- **Gemini CLI commands** (`.gemini/commands/`) — Use their own `{{ }}` placeholder syntax  
- **Spec Kit workflows** (`.specify/workflows/`) — Use Spec Kit-specific placeholder syntax
- **Agent skills** (`.agents/skills/`) — Use their own configuration formats

## Configuration

Unrendered paths are defined in two places:

### 1. `.mustacheignore` File (Visible Configuration)

The `.mustacheignore` file at the scaffold root lists paths that should not be rendered:

```
# .mustacheignore
.github/workflows/
.gemini/commands/
.specify/workflows/
.agents/skills/
```

This file also exists in `plugin-template/.mustacheignore` for reference when examining a generated plugin.

### 2. Hardcoded in Generator (Implementation)

The `scripts/generate-plugin.js` file defines `UNRENDERED_PATHS` (line 754-761) which includes:

- Paths from `.mustacheignore`
- Dynamic agent skills from `scripts/agent-skills.json`

The hardcoded approach allows the generator to include agent skills dynamically as they are synced.

## Why This Matters

### Without Unrendered Paths

If these files were rendered, the following problems would occur:

**GitHub Actions Workflow:**
```yaml
# BEFORE: What we want
name: CI
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: echo ${{ github.ref }}

# AFTER RENDERING: Broken!
name: CI
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: echo ${{ (empty value, {{github.ref}} got rendered as empty!) }}
```

**Spec Kit Workflow:**
```yaml
# BEFORE: What we want
templates:
  - name: Feature
    variables:
      - {{feature_name}}
      - {{author}}

# AFTER RENDERING: Broken!
templates:
  - name: Feature
    variables:
      - my-plugin
      - John Doe
```

### With Unrendered Paths

These files are copied exactly as-is, preserving all template syntax:

```yaml
# GitHub Actions: Preserved
- run: echo ${{ github.ref }}

# Spec Kit: Preserved
variables:
  - {{feature_name}}
  - {{author}}
```

## How to Add New Unrendered Paths

### For the Theme Scaffold

Edit `block-theme-scaffold/.mustacheignore`:

```bash
# .mustacheignore - Add a new line
# Example: If a new vendor tool uses {{ }} syntax
.newvendor/config/
```

The theme generator will automatically:
1. Load from `theme-template/.mustacheignore`
2. Skip rendering for matching paths
3. Copy files exactly as-is

### For the Plugin Scaffold

Both approaches work:

**Option A: Update .mustacheignore (Recommended for static paths)**

Edit `block-plugin-scaffold/.mustacheignore`:

```bash
# .mustacheignore
.newvendor/config/
```

Then update the documentation in this file and in `scripts/generate-plugin.js` comments.

**Option B: Update UNRENDERED_PATHS in generator (For dynamic paths)**

Edit `scripts/generate-plugin.js` (around line 754):

```javascript
const UNRENDERED_PATHS = [
  '.github/workflows',
  '.gemini/commands',
  '.specify/workflows',
  ...require('./agent-skills.json').skills.map(
    (skill) => `.agents/skills/${skill}`
  ),
  '.newvendor/config', // Add here for static paths
];
```

Then document the reason in a comment explaining why that tool's syntax conflicts with Mustache.

## Verification

### Testing

The plugin generator includes tests in `scripts/generate-plugin.test.js`:

```bash
npm test -- generate-plugin.test.js
```

Tests verify:
- `.mustacheignore` files exist
- CI/vendor code paths are listed
- Generated plugins preserve GitHub Actions syntax

The theme generator includes tests in `scripts/__tests__/generate-theme.mustache-ignore.test.js`:

```bash
npm test -- generate-theme.mustache-ignore.test.js
```

### Manual Verification

After generating a plugin, verify unrendered paths were copied correctly:

```bash
# Check GitHub Actions workflows preserved {{ }} syntax
cat generated-plugins/my-plugin/.github/workflows/ci.yml | grep '\${{' 

# Check agent skills were copied
ls generated-plugins/my-plugin/.agents/skills/

# Check Spec Kit workflows preserved {{ }} syntax
cat generated-plugins/my-plugin/.specify/workflows/*.yml | grep '{{'
```

## Maintaining Unrendered Paths

When updating vendor code:

1. **Update in `theme-template/` and `plugin-template/`:** Always keep these sync'd with the scaffold root
2. **Document the reason:** Add comments in `.mustacheignore` or `UNRENDERED_PATHS` explaining why the tool is excluded
3. **Test:** Run tests to ensure unrendered paths are detected
4. **Verify generation:** Generate a test plugin/theme and inspect unrendered files

## Related Documentation

- [GitHub Actions Workflow Reference](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Spec Kit Documentation](https://www.specifyapp.com/)
- [Gemini CLI Reference](https://cli.gemini.dev/)
- [Agent Skills Vendoring](./AGENT-SKILLS.md)

## Common Issues

### Problem: Generated workflow has empty GitHub Actions syntax

**Symptom:** `${{ }}` becomes empty after generation

**Cause:** GitHub Actions syntax was not marked as unrendered

**Solution:** Add `.github/workflows/` to `.mustacheignore` and restart generator

### Problem: Spec Kit configuration is broken after generation

**Symptom:** Spec Kit commands error with "invalid placeholder"

**Cause:** Spec Kit `{{ }}` syntax was rendered as Mustache

**Solution:** Ensure `.specify/workflows/` is in `.mustacheignore`

### Problem: Agent skills reference wrong values

**Symptom:** Agent skills contain plugin-specific values instead of their own placeholders

**Cause:** Agent skills were rendered as Mustache

**Solution:** Verify `.agents/skills/` is in `UNRENDERED_PATHS` and `.mustacheignore`
