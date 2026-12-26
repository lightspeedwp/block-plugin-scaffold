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

### Skipping mustache rendering: `.mustacheignore`

The `.mustacheignore` file (at `plugin-template/.mustacheignore`) lists paths that should be copied without mustache rendering. This is essential for files that contain their own template syntax:

- **GitHub Actions workflows** (`.github/workflows/`) use `${{ }}` syntax
- **Gemini commands** (`.gemini/commands/`) use `{{ }}` for Gemini-specific placeholders
- **Spec Kit workflows** (`.specify/workflows/`) use `{{ }}` for Spec Kit substitutions
- **Vendored agent skills** (`.agents/skills/`) are unmodified upstream copies

**When to add new unrendered paths:**

1. **If adding files with conflicting template syntax**: Does the file use `{{ }}` or similar syntax that would clash with mustache? Add the path to `.mustacheignore`.
2. **If vendoring external files**: Are these unmodified copies (e.g., from WordPress core or another upstream)? Add the path to prevent accidental rendering.
3. **If adding CI/tooling configs**: Do these have their own template language (GitHub Actions, Spec Kit, Terraform, CloudFormation)? Add the path.

Format: one path per line, relative to `plugin-template/`. Lines starting with `#` are comments. The generator will copy files in these paths unchanged, preserving their original syntax.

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

## Troubleshooting

**Generated plugin has broken syntax in CI files:**
- Check that the file's path is listed in `.mustacheignore`
- Verify the path is relative to `plugin-template/`
- Ensure there are no typos in the path

**Files are being rendered but shouldn't be:**
- Add the path to `.mustacheignore` before regenerating
- Files that use `${{ }}` (GitHub Actions), `{{ }}` (Gemini, Spec Kit), or other template syntax must be in `.mustacheignore`

**Files aren't being rendered but should be:**
- Ensure the file has the `.mustache` extension
- Check that it's NOT in `.mustacheignore`
