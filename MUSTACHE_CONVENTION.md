# Mustache Template Convention

## Overview

All files in `plugin-template/` that contain [mustache](https://mustache.github.io/) placeholders must use the `.mustache` file extension. This convention:

- **Signals intent** — clearly identifies which files are templates to be processed by the mustache renderer
- **Enables tooling** — build tools can easily identify and process template files
- **Improves IDE support** — editors can apply mustache syntax highlighting and formatting
- **Clarifies maintenance** — developers immediately know a file will have variables substituted during generation

## Convention

### File Extensions

Files containing mustache variables (`{{variable}}`, `{{#section}}...{{/section}}`, etc.) must end with `.mustache`:

✅ **Correct:**
- `{{slug}}.php.mustache`
- `patterns/{{slug}}-card.php.mustache`
- `languages/{{slug}}.pot.mustache`
- `scf-json/group_{{slug}}_example.json.mustache`

❌ **Incorrect:**
- `{{slug}}.php` (missing `.mustache`)
- `patterns/{{slug}}-card.php` (missing `.mustache`)

### Why Double Extension?

The pattern `filename.{{variable}}.mustache` is used so that:

1. The final filename after substitution is correct: `my-plugin.php` (not `my-plugin.php.mustache`)
2. The `.mustache` extension signals that the file needs processing
3. Build tools know to strip the `.mustache` extension and handle the `{{variable}}` part

### Exceptions

Files in directories listed in `.mustacheignore` are copied without mustache processing and do not need the `.mustache` extension. See `.mustacheignore` for the full list.

## Build Process

When generating a plugin from this scaffold:

1. The generator reads all files in `plugin-template/`
2. Files with `.mustache` extension are processed through the mustache engine
3. Variables like `{{slug}}`, `{{name}}`, etc. are substituted
4. The `.mustache` extension is removed from the output
5. Result: `plugin-template/{{slug}}.php.mustache` → `my-plugin/my-plugin.php`

## Adding New Template Files

When adding new template files to the scaffold:

1. **Add mustache variables** to the file for values that should vary per generated plugin
2. **Name the file** with both the variable placeholder AND `.mustache` extension
3. **Example:** Create `my-config.{{slug}}.json.mustache` for a config file with the slug in the name

## Verification

To verify all template files follow the convention:

```bash
# Find files with mustache variables but missing .mustache extension
find plugin-template -type f ! -name "*.mustache" ! -path "*node_modules*" \
  -exec grep -l "{{" {} \; | grep -v ".mustacheignore"
```

If this returns any files outside of `.mustacheignore` paths, they need the `.mustache` extension added.
