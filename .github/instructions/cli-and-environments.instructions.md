---
title: CLI and WordPress Environment Instructions
description: Guidelines for using WP-CLI, WordPress Studio CLI, and wp-runner in scaffolds and generated themes/plugins
category: Development
audience: Developers, AI Agents
---

# CLI and WordPress Environment Instructions

This document defines how to work with WP-CLI and WordPress Studio in both the scaffolds and generated themes/plugins.

## Overview

The scaffolds and generated projects support both:
- **WordPress Studio CLI** (`studio wp` or `studio`)—the new local development environment with built-in Playground support
- **Standard WP-CLI** (`wp`)—the traditional command-line interface for WordPress

Generated projects include a unified CLI wrapper (`scripts/wp-runner.js`) that automatically detects and routes commands to the appropriate CLI.

## Environment Detection

### Auto-Detection Priority

The `wp-runner.js` script detects the environment in this order:

1. **Explicit override** via flag (`--env=studio` or `--env=wp`) or env var (`WP_CLI_ENV`)
2. **WordPress Studio** (if `studio` CLI is installed and the site is registered)
3. **Standard WP-CLI** (if `wp` is installed)
4. **Error** if neither is available

### Setting Environment Explicitly

**Using flags:**
```bash
npm run wp -- --env=studio plugin list
npm run wp -- --env=wp plugin list
```

**Using environment variable:**
```bash
WP_CLI_ENV=studio npm run wp -- plugin list
WP_CLI_ENV=wp npm run wp -- plugin list
```

**Show detection without running:**
```bash
npm run wp -- --env=none
```

## Usage Patterns

### In Generated Themes/Plugins

All generated themes and plugins include:

```bash
npm run wp               # Routes to studio wp or wp (detected)
npm run env:start        # studio start (or wp-env start if configured)
npm run env:stop         # studio stop (or wp-env stop if configured)
npm run env:preview      # studio preview create
```

### Common WP-CLI Commands

**Through the unified wrapper:**
```bash
npm run wp -- plugin list
npm run wp -- plugin activate my-plugin
npm run wp -- plugin deactivate my-plugin
npm run wp -- i18n make-pot . languages/{{slug}}.pot
npm run wp -- db export
npm run wp -- rewrite flush
npm run wp -- option get blogname
```

**Using explicit environment:**
```bash
npm run wp -- --env=studio plugin list
npm run wp -- --env=wp db export
```

### Translation and Internationalization

Generated projects use the unified CLI for i18n tasks:

```bash
npm run i18n                # Runs makepot and makejson via npm run wp
npm run makepot             # Uses npm run wp -- i18n make-pot
npm run makejson            # Uses npm run wp -- i18n make-json
```

## WordPress Studio vs. WP-CLI

| Feature | WordPress Studio | WP-CLI |
| --- | --- | --- |
| **Installation** | Download from developer.wordpress.com/studio | Via `brew install wp-cli` or other package managers |
| **Local WordPress** | Built-in with Playground sandbox | Requires Docker (`wp-env`) or manual setup |
| **Command prefix** | `studio wp` or just `studio` | `wp` |
| **Blueprints** | Yes, `blueprint.json` auto-runs at site creation | No, use WP-CLI scripts |
| **Preview sharing** | Yes, `studio preview create` | No |
| **Activation workflow** | `studio wp plugin activate` after `studio create` | Manual activation or `wp plugin activate` |

## For AI Agents

### Rules

1. **Always check environment first** before running WP-CLI commands:
   - Look for `studio` command availability
   - If the target directory is inside a WordPress Studio site, prefer `studio wp`
   - Fall back to standard `wp` only if Studio is not available

2. **Prefer `npm run wp --`** inside generated projects:
   - Generated projects have `npm run wp` configured
   - This abstracts the environment choice and works consistently

3. **Never hardcode CLI choice:**
   - Avoid `studio wp` or just `wp`
   - Use `npm run wp --` or let the user choose via flags/env vars

4. **Flush after structural changes:**
   - After generating custom post types, taxonomies, or blocks
   - Run `npm run wp -- rewrite flush --hard`
   - This ensures permalinks and routing are up to date

5. **Secure Custom Fields (SCF):**
   - Generated plugins declare `Requires Plugins: secure-custom-fields`
   - WordPress refuses to activate them on sites running ACF/ACF Pro alone
   - Use `npm run wp -- plugin install secure-custom-fields --activate` to test

### Workflow

When generating or working with a theme/plugin:

```bash
# 1. Generate the theme/plugin
node scripts/generate-theme.js --slug my-theme --name "My Theme" --author "Me"

# 2. Navigate into the generated project
cd output-theme/my-theme

# 3. Install dependencies
npm install
composer install

# 4. Start development (auto-detects environment)
npm run env:start          # Starts WordPress Studio or wp-env
npm run start              # Builds and watches

# 5. Test with unified CLI
npm run wp -- plugin list  # Auto-detects and routes

# 6. After custom post types or taxonomy changes
npm run wp -- rewrite flush --hard

# 7. Stop when done
npm run env:stop
```

## Blueprints

Generated themes and plugins include `blueprint.json` with Mustache placeholders:

```json
{
  "title": "{{theme_name}}",
  "plugins": ["secure-custom-fields"],
  "theme": "{{theme_slug}}"
}
```

**Using with WordPress Studio:**

```bash
# After generation, in the project folder:
studio create --blueprint blueprint.json --path ~/WordPress/my-site
```

The blueprint:
- Installs and activates Secure Custom Fields
- Activates the theme or plugin
- Flushes rewrite rules
- Logs you in

## Environment Configuration Files

### Generated Theme/Plugin

- **`.wp-env.json`** (legacy, for `wp-env` / Docker)
- **`blueprint.json`** (for WordPress Studio Playground)

### Scaffold Root

- **`composer.json`** (PHP dependencies)
- **`package.json`** (Node dependencies and scripts)

Both are managed separately; never edit generated files in the scaffold.

## Troubleshooting

### "No WordPress CLI environment detected"

**Solution:** Install one of:
- WordPress Studio: https://developer.wordpress.com/studio/
- WP-CLI: https://wp-cli.org/

Then set the environment explicitly if needed:
```bash
npm run wp -- --env=studio plugin list
```

### Commands fail with WordPress Studio

**Check registration:**
```bash
studio site list
```

If your site is not listed, it may not be registered. Use `studio create` to set up a new site, or check the Windows/Linux documentation for your environment.

### Commands fail with WP-CLI

**Check installation:**
```bash
wp --version
```

**For Docker-based setup (`wp-env`):**
```bash
npm run env:start
wp db export
npm run env:stop
```

### Rewrite rules not updating

**Solution:** Always flush after structure changes:
```bash
npm run wp -- rewrite flush --hard
```

## References

- [WordPress Studio Documentation](https://developer.wordpress.com/studio/)
- [WP-CLI Official Handbook](https://developer.wordpress.org/cli/)
- [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/)
