# Testing Guide - {{name}}

This guide covers all testing configurations for {{name}}.

## Quick Start

### PHP Tests

```bash
# Install dependencies
composer install

# Run all PHP tests and linting
composer run lint      # Code standards (WordPress Coding Standards)
composer run phpstan   # Static analysis (level 6)
composer run test      # Unit tests (PHPUnit)
```

### JavaScript Tests

```bash
# Install dependencies
npm install

# Run all JS linting and tests
npm run lint           # Lint JS, CSS, block.json, Markdown
npm run test:unit      # Vitest unit tests
npm run test:e2e       # Playwright E2E tests (requires wp-env)
```

## PHP Testing

### PHPUnit (Unit Tests)

Located in `phpunit/`, unit tests run **without WordPress**.

**Key Features:**
- Uses **Brain Monkey** for function mocking
- Tests PHP classes, helper functions, hooks
- Bootstrap loads plugin constants and test utilities

**Run:**
```bash
composer run test

# Specific file
phpunit phpunit/CoreTest.php

# With coverage
phpunit --coverage-html coverage/

# Verbose
phpunit --verbose
```

**Write a Test:**
```php
<?php
namespace {{namespace}}\tests;

use {{namespace}}\classes\Core;

class MyFeatureTest extends TestCase {
  public function test_feature_works() {
    // Brain Monkey stubs WordPress functions
    Functions\when('get_option')->justReturn('value');
    
    // Call function or class method
    $core = new Core();
    $result = $core->my_feature();
    
    // Assert
    $this->assertSame('expected', $result);
  }
}
```

### PHPStan (Static Analysis)

Located in `phpstan.neon`, checks PHP code for type errors at **Level 6** (strict).

**Run:**
```bash
composer run phpstan

# Check specific file
phpstan analyse inc/class-core.php

# Generate baseline for known issues
phpstan analyse --generate-baseline
```

**Bootstrap:** `phpunit/phpstan-bootstrap.php` defines plugin constants.

**Include:** WordPress extension (szepeviktor/phpstan-wordpress) for WP-specific types.

### PHPCS (Code Standards)

Located in `phpcs.xml.dist`, enforces **WordPress Coding Standards**.

**Run:**
```bash
composer run lint      # Check all PHP files
composer run lint:fix  # Automatically fix issues

# Check specific directory
phpcs inc/

# Fix a file
phpcbf inc/class-core.php
```

**Configuration:**
- Scans: `{{slug}}.php`, `inc/`, but excludes `vendor/`, `node_modules/`, `build/`, `test/`
- Text domain: `{{textdomain}}`
- Minimum PHP: 8.0

## JavaScript Testing

### Vitest (Unit Tests)

JavaScript components and utilities tested with Vitest.

**Run:**
```bash
npm run test:unit

# Watch mode (re-run on file changes)
npm run test:unit -- --watch

# Coverage report
npm run test:unit -- --coverage

# Debug mode
npm run test:unit -- --inspect-brk
```

**Location:** `test/unit/`
**Files:** `*.test.js` or `*.spec.js`

### Playwright (E2E Tests)

Browser tests against WordPress running in wp-env.

**Start WordPress:**
```bash
npm run env:start
```

**Run tests** (new terminal):
```bash
npm run test:e2e

# Headed mode (see browser)
npm run test:e2e -- --headed

# Debug mode (interactive)
npx playwright test --debug

# Specific file
npm run test:e2e -- test/e2e/blocks.spec.js
```

**Location:** `test/e2e/`
**Files:** `*.spec.js`

**Global Setup:** `test/e2e/global-setup.js`
- Creates WordPress admin user
- Logs in and saves auth state
- All tests reuse cached session

**Write a Test:**
```javascript
import { test, expect } from '@playwright/test';

test('block renders in editor', async ({ page, context }) => {
  // Global setup handles login automatically
  
  // Navigate
  await page.goto('/wp-admin/post-new.php');
  
  // Wait and interact
  await page.click('[aria-label="Add block"]');
  await page.fill('[placeholder="Search"]', '{{name}}');
  
  // Assert
  await expect(page.locator('.wp-block-{{slug}}')).toBeVisible();
});
```

## Configuration Files

### Composer (`composer.json`)

Defines PHP dependencies and scripts:

```json
{
  "require-dev": {
    "brain/monkey": "^2.6",
    "phpunit/phpunit": "^11.5",
    "phpstan/phpstan": "^2.2",
    "szepeviktor/phpstan-wordpress": "^2.0",
    "wp-coding-standards/wpcs": "^3.0"
  },
  "scripts": {
    "lint": "phpcs",
    "lint:fix": "phpcbf",
    "phpstan": "phpstan analyse --memory-limit=1G",
    "test": "phpunit"
  }
}
```

**Mustache Values:**
- `{{slug}}` – Plugin slug
- `{{namespace}}` – PHP namespace (e.g., MyPlugin\classes)
- `{{repo_url}}` – GitHub repository URL

### PHPUnit (`phpunit.xml`)

Configures unit test runner:

```xml
<phpunit bootstrap="phpunit/bootstrap.php">
  <testsuites>
    <testsuite name="unit">
      <directory suffix="Test.php">./phpunit</directory>
    </testsuite>
  </testsuites>
  <source>
    <include>
      <directory suffix=".php">./inc</directory>
    </include>
  </source>
</phpunit>
```

**Bootstrap** (`phpunit/bootstrap.php`):
- Loads Composer autoloader
- Defines WordPress constants via `phpstan-bootstrap.php`
- Initializes test framework

**Key Setting:**
- `failOnWarning="true"` – Treat warnings as failures
- `failOnRisky="true"` – Flag risky tests
- `cacheDirectory=".phpunit.cache"` – Cache directory

### PHPStan (`phpstan.neon`)

Static analysis configuration:

```neon
includes:
  - vendor/szepeviktor/phpstan-wordpress/extension.neon

parameters:
  level: 6
  bootstrapFiles:
    - phpunit/phpstan-bootstrap.php
  paths:
    - {{slug}}.php
    - inc/
  ignoreErrors:
    # Ignore known false positives
    - identifier: require.fileNotFound
      path: inc/class-core.php
```

**Level 6 (Strict):**
- Full type coverage required
- Union types checked
- Property access validated

### PHPCS (`phpcs.xml.dist`)

Code standards configuration:

```xml
<ruleset name="{{name}}">
  <file>.</file>
  <exclude-pattern>/vendor/</exclude-pattern>
  <exclude-pattern>/node_modules/</exclude-pattern>
  <rule ref="WordPress"/>
  <rule ref="WordPress.WP.I18n">
    <property name="text_domain" type="array">
      <element value="{{textdomain}}"/>
    </property>
  </rule>
</ruleset>
```

**Mustache Values:**
- `{{name}}` – Plugin name
- `{{textdomain}}` – Plugin text domain

### Playwright (`playwright.config.js`)

E2E test configuration:

```javascript
const baseConfig = require('@wordpress/scripts/config/playwright.config.js');

module.exports = {
  ...baseConfig,
  testDir: './test/e2e',
  webServer: {
    command: 'npm run env:start',
  },
};
```

**Extends:** WordPress Playwright configuration
**Base URL:** http://localhost:8888 (wp-env default)

## Test File Conventions

### PHP Unit Tests

**Location:** `phpunit/`
**Naming:** `*Test.php` (e.g., `CoreTest.php`, `HelperFunctionsTest.php`)
**Base class:** `TestCase` (extends Yoast PHPUnit Polyfills)

**Template:**
```php
<?php
namespace {{namespace}}\tests;

use {{namespace}}\classes\YourClass;

class YourTest extends TestCase {
  
  protected function set_up() {
    parent::set_up();
    // Additional setup per test method
  }
  
  public function test_something_works() {
    $this->assertTrue( true );
  }
}
```

**Always:**
- Extend `TestCase`
- Use `Brain\Monkey\Functions` for stubs
- Use `Brain\Monkey\Filters` for filter mocking
- Use `Mockery` for complex mocking

### JavaScript Unit Tests

**Location:** `test/unit/`
**Naming:** `*.test.js` or `*.spec.js`
**Framework:** Vitest + Testing Library

### E2E Tests

**Location:** `test/e2e/`
**Naming:** `*.spec.js`
**Framework:** Playwright
**Global Setup:** `test/e2e/global-setup.js` (runs once before all tests)

## Pre-Commit Checklist

Before committing **any changes**:

```bash
✓ composer run lint
✓ composer run phpstan
✓ composer run test
✓ npm run lint
✓ npm run test:unit (if JS code changed)
```

Before deploying or pushing to main:

```bash
✓ npm run env:start
✓ npm run test:e2e
✓ All above checks pass
```

## Troubleshooting

### PHPUnit: "Call to undefined function..."
→ Check `bootstrap.php` loads your plugin code.
→ Verify `Brain\Monkey\setUp()` is called in `set_up()`.

### PHPStan: "Class not found"
→ Add `require_once` in `phpstan-bootstrap.php`.
→ Or add import: `use {{namespace}}\classes\YourClass;`

### Playwright: "Timeout waiting for element"
→ Increase timeout: `page.waitForSelector('.element', { timeout: 10000 })`
→ Debug: add `--headed` and `--debug` flags

### wp-env: "Port already in use"
→ Stop existing instance: `npm run env:stop`
→ Or: `kill $(lsof -t -i:8888)`

## Mustache Values Reference

| Variable | Example |
|----------|---------|
| `{{name}}` | My Plugin Name |
| `{{slug}}` | my-plugin |
| `{{namespace}}` | MyPlugin\classes |
| `{{upper.namespace}}` | MY_PLUGIN |
| `{{textdomain}}` | my-plugin |
| `{{repo_url}}` | https://github.com/user/plugin |
| `{{requires_wp}}` | 6.5 |
| `{{requires_php}}` | 8.0 |

## Resources

- [PHPUnit Documentation](https://phpunit.de/)
- [Brain Monkey Documentation](https://giuseppe-mazzapica.gitbook.io/brain-monkey/)
- [PHPStan Documentation](https://phpstan.org/)
- [Playwright Documentation](https://playwright.dev/)
- [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/)
- [@wordpress/scripts](https://github.com/WordPress/gutenberg/tree/trunk/packages/scripts)
- [WordPress Plugin Handbook](https://developer.wordpress.org/plugins/)
