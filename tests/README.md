# Block Plugin Scaffold Tests

This directory houses all test suites for the block-plugin-scaffold and generated plugins.

## Test Structure

```
tests/
├── e2e/              # End-to-end tests (Playwright)
├── js/               # JavaScript unit tests (Vitest)
├── php/              # PHP unit tests (PHPUnit)
├── __mocks__/        # Shared mock utilities
├── fixtures/         # Shared test data
├── bootstrap.php     # PHPUnit bootstrap configuration
└── test-helper.js    # Shared test utilities
```

## Running Tests

### JavaScript Unit Tests (Vitest)

```bash
npm run test:unit        # Run all tests
npm run test:unit --watch    # Watch mode
npm run test:unit --coverage # With coverage report
```

### End-to-End Tests (Playwright)

Requires a running WordPress environment:

```bash
npm run env:start                # Terminal 1: Start wp-env
npm run test:e2e                 # Terminal 2: Run tests
npm run test:e2e --headed        # Run with browser visible
npm run test:e2e --debug         # Debug mode
```

### PHP Unit Tests (PHPUnit)

```bash
composer run test                # Run PHPUnit tests
composer run phpstan             # Run static analysis
```

## Test Coverage Requirements

- **JavaScript**: 70% minimum
- **PHP**: 70% minimum
- **E2E**: Critical user paths and block functionality

## Writing Tests

### JavaScript Unit Test Example

```javascript
// tests/js/my-block.test.js
import { render, screen } from '@testing-library/react';
import MyBlock from '../../src/blocks/my-block';

describe( 'MyBlock', () => {
	it( 'renders with correct attributes', () => {
		const attributes = { text: 'Hello World' };
		render( <MyBlock attributes={attributes} /> );
		expect( screen.getByText( 'Hello World' ) ).toBeInTheDocument();
	} );
} );
```

### PHP Unit Test Example

```php
// tests/php/test-my-block.php
class Test_My_Block extends WP_UnitTestCase {
	public function test_block_registers_correctly() {
		$this->assertTrue( 
			is_array( WP_Block_Type_Registry::get_instance()->get_registered( 'my-plugin/my-block' ) )
		);
	}
}
```

### Playwright E2E Test Example

```javascript
// tests/e2e/block-insertion.spec.js
import { test, expect } from '@playwright/test';

test.describe( 'Block Insertion', () => {
	test( 'user can insert and edit block', async ( { page } ) => {
		await page.goto( '/wp-admin/post-new.php?post_type=page' );
		await page.click( 'button[aria-label="Add block"]' );
		await page.fill( 'input[placeholder="Search"]', 'My Block' );
		await page.click( 'button:has-text("My Block")' );
		await expect( page.locator( '[data-type="my-plugin/my-block"]' ) ).toBeVisible();
	} );
} );
```

## Fixtures & Test Data

Place test fixtures in `fixtures/` directory:

```
fixtures/
├── generation/           # Generation test data
│   ├── default.json
│   └── README.md
├── config.test.json
├── plugin-config.example.json
└── [other fixtures]
```

## Mocks

Shared mocks are in `__mocks__/`:

- `fileMock.js` - Mock file imports
- `styleMock.js` - Mock CSS/SCSS imports
- `verify-mocks.js` - Verify mock setup
- Add more as needed

## Configuration Files

- `vitest.config.mts` - Vitest configuration
- `playwright.config.js` - Playwright configuration
- `phpunit.xml` - PHPUnit configuration
- `composer.json` - PHP dependencies

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [PHPUnit Documentation](https://phpunit.de/)
- [WordPress Testing Documentation](https://developer.wordpress.org/plugins/testing/)
- [WordPress E2E Test Utils Playwright](https://github.com/WordPress/gutenberg/tree/trunk/packages/e2e-test-utils-playwright)
