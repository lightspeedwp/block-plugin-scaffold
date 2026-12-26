# Mustache Variable Scanning - Quick Start

## For Theme Developers

### View All Variables
```bash
cd block-theme-scaffold
npm run scan:mustache
```

Shows top 20 variables by usage, categorized by type.

### After Adding a New Template Variable
```bash
npm run scan:mustache:registry
git diff scripts/mustache-variables-registry.json
git add scripts/mustache-variables-registry.json
git commit -m "feat: add {{my_new_variable}}"
```

### Before Committing (Local)
```bash
npm run scan:mustache:validate
# Exits 0 if registry matches actual usage
# Exits 1 if variables are added/removed
```

### For CI/CD Pipelines
Add to your workflow:
```bash
npm run scan:mustache:validate
```

Prevents registry drift in pull requests.

## NPM Commands Reference

| Command | Purpose |
|---------|---------|
| `npm run scan:mustache` | Display summary (default) |
| `npm run scan:mustache:registry` | Update registry from files |
| `npm run scan:mustache:fixtures` | Update test fixtures |
| `npm run scan:mustache:json` | Output as JSON |
| `npm run scan:mustache:validate` | CI validation (fail if out of sync) |

## Understanding the Registry

**Location**: `scripts/mustache-variables-registry.json`

**What it tracks**:
- Variable name and category
- Data type (string, boolean, array, etc.)
- Format hint (url, email, color, semver, etc.)
- Files where it appears
- Line numbers of each usage
- Total occurrence count

**Example**:
```json
{
  "summary": {
    "totalFiles": 681,
    "filesWithVariables": 222,
    "uniqueVariables": 171,
    "totalOccurrences": 2126
  },
  "variables": {
    "theme_slug": {
      "name": "theme_slug",
      "category": "core_identity",
      "type": "string",
      "format": "slug",
      "files": ["file1.php", "file2.php"],
      "count": 716,
      "usage": [
        { "file": "file1.php", "line": 42 },
        { "file": "file2.php", "line": 100 }
      ]
    }
  }
}
```

## Common Workflows

### Adding a New Variable

```bash
# 1. Add to your template
echo '{{my_new_var}}' >> theme-template/parts/footer.php

# 2. Update the registry
npm run scan:mustache:registry

# 3. The scanner auto-detects type (from name heuristics)
# Type inference examples:
#   {{author_email}}    → type: "string", format: "email"
#   {{primary_color}}   → type: "string", format: "color"
#   {{version}}         → type: "string", format: "semver"
#   {{is_featured}}     → type: "boolean"
#   {{tag_ids}}         → type: "array"

# 4. Commit
git add scripts/mustache-variables-registry.json
git commit -m "feat: add {{my_new_var}}"
```

### Renaming a Variable (Breaking Change)

```bash
# 1. Update all templates
sed -i 's/{{old_name}}/{{new_name}}/g' theme-template/**/*.php

# 2. Update registry
npm run scan:mustache:registry

# 3. Git diff will show the change
git diff scripts/mustache-variables-registry.json

# 4. Commit as breaking change
git commit -m "BREAKING: rename {{old_name}} → {{new_name}}"
```

### Verifying Config Matches Variables

```bash
# Check that theme-config.json has all required variables
node scripts/scan-mustache-variables.js --validate theme-config.json

# Reports:
# - Missing variables (in files but not in config)
# - Unused config fields (in config but not in files)
```

### Tracking Changes Between Versions

```bash
# See what variables changed between releases
git diff v1.0.0 v2.0.0 -- scripts/mustache-variables-registry.json

# - Lines starting with - are removed variables (breaking change)
# - Lines starting with + are added variables (new config needed)
```

## Learning More

For detailed information, see:
- **System Architecture**: `docs/MUSTACHE-SCANNING-SYSTEM.md`
- **Schema Mappings**: `docs/MUSTACHE-VARIABLES.md`
- **Implementation Details**: `IMPLEMENTATION-GUIDE.md`

## Troubleshooting

### "Registry validation failed" in CI
```bash
# Locally, update the registry
npm run scan:mustache:registry

# Review changes
git diff scripts/mustache-variables-registry.json

# Commit and push
git add scripts/mustache-variables-registry.json
git commit -m "chore: update mustache registry"
```

### Variable not being discovered
1. Check file type is scanned (`.php`, `.js`, `.json`, `.md`, `.css`, `.scss`, etc.)
2. Verify directory is in scan path (see `THEME_SCAN_DIRS` in `scan-mustache-variables.js`)
3. Check `.mustacheignore` doesn't exclude it
4. Ensure correct syntax: `{{variable}}` (no spaces inside braces)

### Type inference seems wrong
Manually edit the registry JSON to override:
```json
{
  "my_var": {
    "type": "number",
    "format": "integer"
  }
}
```

Changes are preserved on next registry update.

## For CI/CD Integration

### GitHub Actions
```yaml
- name: Validate mustache registry
  run: npm run scan:mustache:validate
```

### GitLab CI
```yaml
validate:mustache:
  script:
    - npm run scan:mustache:validate
```

### Local Pre-commit Hook
```bash
#!/bin/bash
# .git/hooks/pre-commit
npm run scan:mustache:validate || exit 1
```

---

**Need help?** See the full documentation in `docs/MUSTACHE-SCANNING-SYSTEM.md`
