# Mustache Variable Scanning System

## Overview

The LightSpeed WordPress scaffolds (block-plugin-scaffold and block-theme-scaffold) use a **shared mustache variable scanning system** to track, validate, and manage template placeholders across the codebase.

Both scaffolds now have:
- **Reusable core scanning module** (`scripts/utils/scan-core.js`)
- **CLI scanning scripts** (`scripts/scan-mustache-variables.js`)
- **Automatic type/format inference**
- **Registry versioning** (track changes between scaffold versions)
- **CI validation** (fail if registry is out of sync)
- **Configuration validation** (ensure configs supply all required variables)

## Architecture

```
block-plugin-scaffold/
├── scripts/
│   ├── utils/
│   │   ├── scan-core.js              [SHARED] Core scanning logic
│   │   ├── scan.js                   [PLUGIN] Extends scan-core
│   │   └── registry-diff.js          Diff reporting
│   └── scan-mustache-variables.js    [PLUGIN] CLI interface
│
block-theme-scaffold/
├── scripts/
│   ├── utils/
│   │   └── scan-core.js              [SHARED] Core scanning logic
│   └── scan-mustache-variables.js    [THEME] CLI interface (mirrors plugin)
│
docs/
├── MUSTACHE-VARIABLES.md             [THEME] Field → variable mappings
└── MUSTACHE-SCANNING-SYSTEM.md       [SHARED] This file
```

## Shared Core Module: `scan-core.js`

The `scan-core.js` module provides the foundation for both scaffolds:

### Exports

```javascript
// Constants
MUSTACHE_REGEX              // Regex for mustache placeholders
FILTERS                     // Transform filters (upper, lower, etc.)
SCAN_EXTENSIONS             // File types to scan
EXCLUDE_DIRS                // Directories to skip

// Core scanning
loadIgnorePatterns()        // Load .mustacheignore patterns
shouldIgnorePath()          // Check if path matches ignore patterns
scanDirectory()             // Recursively scan for files
extractVariables()          // Find all {{...}} placeholders
variableName()              // Extract variable from tag with filters
countOccurrences()          // Count variable usage

// Type inference
inferVariableType()         // Guess type/format from name
categorizeVariable()        // Assign semantic category

// Registry building
buildRegistry()             // Discover and catalog all variables

// Utilities
sortVariablesAlphabetically()
flattenConfig()
isDerivedVariable()
```

### Key Features

1. **Flexible directory scanning**: Customize which directories to scan
2. **Pattern-based exclusions**: Support `.mustacheignore` files and patterns
3. **Type inference heuristics**: Auto-detect types from variable names
4. **Registry building**: Tracks files, line numbers, and usage counts
5. **Change detection**: Compare old vs. new registries
6. **Configuration validation**: Ensure config keys match discovered variables

## CLI Scripts

Both scaffolds provide identical CLI interfaces:

### Display Summary (Default)
```bash
npm run scan:mustache
```

Shows statistics and top 20 variables by usage.

**Output**:
```
📋 Mustache Variables Registry Summary

Scanned 681 template file(s) across 4 directories.
Discovered 171 unique mustache variable(s) in 222 file(s).
Total placeholder occurrences: 2126.

Variables by category:
   core_identity: 4 variable(s)
   versioning: 6 variable(s)
   ...
```

### Update Registry
```bash
npm run scan:mustache:registry
```

Discovers variables and updates `scripts/mustache-variables-registry.json`. Reports added/removed/modified variables.

**Output**:
```
✅ Updated mustache registry: scripts/mustache-variables-registry.json
📊 Summary:
   Total files scanned: 681
   Files with variables: 222
   Unique variables: 171
   Total occurrences: 2126

⚠️  4 variable(s) found in files but missing from registry:
    - new_variable
    ...

⚠️  2 variable(s) in registry not found in any file:
    - old_variable
    ...
```

### Generate Fixtures (For Testing)
```bash
npm run scan:mustache:fixtures
```

Updates test fixtures with current registry state.

### Output as JSON
```bash
npm run scan:mustache:json
```

Prints registry as JSON (for piping to other tools, CI/CD, etc.).

**Output**:
```json
{
  "summary": {
    "totalFiles": 681,
    "filesWithVariables": 222,
    "uniqueVariables": 171,
    "totalOccurrences": 2126
  },
  "variables": {
    "variable_name": {
      "name": "variable_name",
      "category": "core_identity",
      "type": "string",
      "files": ["path/to/file.php"],
      "count": 5,
      "usage": [...]
    }
  }
}
```

### CI Validation (Fail if Out of Sync)
```bash
npm run scan:mustache:validate
# or
npm run-script scan:mustache:validate -- --ci-fail
```

Checks that the registry matches actual file usage. Fails (exit 1) if:
- Variables are found in files but missing from registry
- Variables are in registry but not found in any file

**Usage in CI/CD**:

```yaml
# GitHub Actions
- name: Validate mustache registry
  run: npm run scan:mustache:validate
  
# GitLab CI
validate:mustache:
  script:
    - npm run scan:mustache:validate
```

### Validate Configuration
```bash
node scripts/scan-mustache-variables.js --validate path/to/config.json
```

Checks that a configuration file supplies all required variables. Reports:
- Missing variables (found in files, not in config)
- Unused config fields (not found in any template)

## Registry Structure

The registry JSON file tracks all discovered variables:

```json
{
  "summary": {
    "totalFiles": 681,
    "filesWithVariables": 222,
    "uniqueVariables": 171,
    "totalOccurrences": 2126
  },
  "variables": {
    "variable_name": {
      "name": "variable_name",
      "category": "core_identity",
      "type": "string",
      "format": "slug",
      "files": [
        "path/to/file.php",
        "path/to/other.js"
      ],
      "count": 5,
      "usage": [
        { "file": "path/to/file.php", "line": 42 },
        { "file": "path/to/file.php", "line": 100 }
      ]
    }
  }
}
```

### Registry Fields

| Field | Type | Description |
|-------|------|-------------|
| `summary` | object | Statistics about the scan |
| `summary.totalFiles` | number | Total files scanned |
| `summary.filesWithVariables` | number | Files containing ≥1 variable |
| `summary.uniqueVariables` | number | Count of unique variable names |
| `summary.totalOccurrences` | number | Sum of all variable usages |
| `variables` | object | Variables keyed by name |
| `variables[name].name` | string | Variable name |
| `variables[name].category` | string | Semantic category |
| `variables[name].type` | string | Data type (string, number, boolean, array, object) |
| `variables[name].format` | string | Optional format (url, email, semver, color, etc.) |
| `variables[name].files` | array | Relative paths where variable appears |
| `variables[name].count` | number | Total occurrences |
| `variables[name].usage` | array | Line-by-line usage details |

## Categories

Variables are automatically categorized by semantic meaning:

| Category | Schema Fields | Purpose |
|----------|---------------|---------|
| `core_identity` | theme_slug, theme_name, namespace, description | Identify the theme |
| `author_contact` | author_name, author_email, author_uri, year | Attribution, copyright |
| `versioning` | version, min_wp_version, min_php_version | Compatibility tracking |
| `urls` | author_uri, support_url, docs_url | External resource links |
| `design_colors` | primary_color, secondary_color, etc. | Color design system |
| `design_typography` | base_font_family, heading_font_family | Font stacks |
| `design_layout` | content_width, spacing_unit, border_radius | Structural design |
| `content_strings` | copyright_text, footer_text, tagline | User-facing text |
| `images` | logo_url, favicon_url, hero_image_url | Media assets |
| `theme_metadata` | tags, textdomain, domain_path | Registry metadata |
| `ui_components` | button_style, card_style | Component design |
| `other` | (miscellaneous) | Uncategorized variables |

## Type Inference

Types are inferred from variable names (heuristic-based). Examples:

```
Variable Name           → Type       Format
─────────────────────────────────────────────
primary_url            → string      url
support_email          → string      email
version                → string      semver
primary_color          → string      color
is_featured            → boolean     —
max_width              → number      —
tag_ids                → array       —
metadata_json          → object      json
license                → string      spdx
(default)              → string      —
```

## Workflow: Adding a New Variable

1. **Add placeholder to template**:
   ```php
   <span>{{my_new_variable}}</span>
   ```

2. **Scan for new variables**:
   ```bash
   npm run scan:mustache:registry
   ```

3. **Review changes**:
   ```bash
   git diff scripts/mustache-variables-registry.json
   ```

4. **Add to config template**:
   ```json
   {
     "my_new_variable": "default value"
   }
   ```

5. **Commit**:
   ```bash
   git add scripts/mustache-variables-registry.json
   git commit -m "feat: add {{my_new_variable}} to templates"
   ```

## Workflow: Breaking Changes & Versioning

Track variable changes between scaffold versions:

```bash
# See what changed between versions
git diff v1.0.0 v2.0.0 -- scripts/mustache-variables-registry.json

# Removed variables (breaking change)
# - git diff will show - removed entries

# Added variables (new features)
# - git diff will show + new entries

# Type changes (breaking change)
# - git diff will show changed type/format fields
```

## Workflow: CI/CD Integration

Add to your CI pipeline to prevent out-of-sync registries:

```yaml
# GitHub Actions (.github/workflows/ci.yml)
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '24.18.0'
      - run: npm ci
      - run: npm run scan:mustache:validate

# GitLab CI (.gitlab-ci.yml)
validate:mustache:
  image: node:24.18.0
  script:
    - npm ci
    - npm run scan:mustache:validate
```

## Shared Core Development

When updating `scan-core.js`, changes apply to **both scaffolds** automatically.

### Distribution

The file is currently **copied** to both scaffolds:
- `block-plugin-scaffold/scripts/utils/scan-core.js`
- `block-theme-scaffold/scripts/utils/scan-core.js`

**Future options**:
1. **Monorepo symlinks**: Symlink to a shared location
2. **Npm package**: Publish as a private package
3. **Git submodule**: Use a submodule for the shared module
4. **Copy on build**: Copy during build/scaffold generation

## Extending the System

### Adding Custom Ignore Patterns

Create `.mustacheignore` in the scaffold root:

```
# .mustacheignore
node_modules/
vendor/
docs/examples/**
*.bak
```

Format is similar to `.gitignore`.

### Customizing Scan Directories

Edit `scan-mustache-variables.js`:

```javascript
const THEME_SCAN_DIRS = [
    '.',                // Root
    'theme-template',   // Template files
    '.github',          // Workflows, agents
    'docs',             // Documentation
    // Add more directories...
];
```

### Adding Custom Type Inference

Edit `scan-core.js` → `inferVariableType()`:

```javascript
function inferVariableType(varName, usage, files) {
  const name = varName.toLowerCase();

  // Add custom patterns
  if (name === 'my_special_var') {
    return { type: 'object', format: 'custom' };
  }

  // ... rest of function
}
```

### Adding Custom Categories

Edit `scan-core.js` → `categorizeVariable()`:

```javascript
function categorizeVariable(varName) {
  const cleanName = variableName(varName);

  // Add custom category
  if (cleanName.includes('my_domain')) {
    return 'custom_category';
  }

  // ... rest of function
}
```

## Troubleshooting

### "Cannot find module './utils/scan-core'"
The shared core module must exist in both scaffolds.
```bash
# Copy from plugin to theme scaffold
cp block-plugin-scaffold/scripts/utils/scan-core.js \
   block-theme-scaffold/scripts/utils/scan-core.js
```

### "Registry is out of sync" in CI
The registry file doesn't match discovered variables. Update it:
```bash
npm run scan:mustache:registry
git add scripts/mustache-variables-registry.json
git commit -m "chore: update mustache registry"
```

### Variables not being discovered
1. Check file extensions (must match `SCAN_EXTENSIONS`)
2. Check `.mustacheignore` for overly broad patterns
3. Verify `THEME_SCAN_DIRS` includes the right folders
4. Run with `--json` flag to see raw output

### Type inference seems wrong
Edit the registry JSON manually to override:
```json
{
  "my_var": {
    "type": "number",
    "format": "integer"
  }
}
```

Then re-run `npm run scan:mustache:registry` (it will preserve your edits).

## References

- **Core module**: `scripts/utils/scan-core.js` (shared)
- **Plugin CLI**: `block-plugin-scaffold/scripts/scan-mustache-variables.js`
- **Theme CLI**: `block-theme-scaffold/scripts/scan-mustache-variables.js`
- **Theme mapping docs**: `block-theme-scaffold/docs/MUSTACHE-VARIABLES.md`
- **Plugin registry**: `block-plugin-scaffold/scripts/mustache-variables-registry.json`
- **Theme registry**: `block-theme-scaffold/scripts/mustache-variables-registry.json`
