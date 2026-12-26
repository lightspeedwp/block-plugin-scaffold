/**
 * Playwright configuration for {{name}} plugin end-to-end tests.
 *
 * Tests the WordPress editor and front-end functionality for plugin blocks.
 * Recommended packages:
 * - @playwright/test: Playwright testing framework
 * - @wordpress/e2e-test-utils-playwright: WordPress Playwright utilities
 * - axe-core: Accessibility testing (via axe-playwright)
 * - @axe-core/playwright: Accessibility testing integration
 *
 * Run tests with:
 * - npm run env:start  # Start local WordPress environment
 * - npm run test:e2e   # Run all e2e tests
 * - npm run test:e2e:a11y  # Run accessibility tests
 *
 * @see https://playwright.dev/
 * @see https://github.com/WordPress/gutenberg/tree/trunk/packages/e2e-test-utils-playwright
 * @see https://github.com/dequelabs/axe-core/tree/develop/packages/playwright
 */

// Default to the wp-env development site, which both runtimes serve.
process.env.WP_BASE_URL ??= 'http://localhost:8888';

const { defineConfig } = require( '@playwright/test' );
const baseConfig = require( '@wordpress/scripts/config/playwright.config.js' );

module.exports = defineConfig( {
	...baseConfig,

	// E2E test directory for {{name}} plugin
	testDir: './test/e2e',

	// Web server startup and teardown
	webServer: {
		...baseConfig.webServer,
		command: 'npm run env:start',
		// Give the server time to start (ms)
		reuseExistingServer: !process.env.CI,
	},

	// Global test settings
	use: {
		...baseConfig.use,
		// Base URL for tests
		baseURL: process.env.WP_BASE_URL,
		// Trace to record action traces (useful for debugging)
		trace: 'on-first-retry',
		// Screenshot on failure
		screenshot: 'only-on-failure',
	},

	// Timeout settings (ms)
	timeout: 30 * 1000, // 30 seconds per test
	expect: {
		timeout: 10 * 1000, // 10 seconds for expectations
	},

	// Retry flaky tests once in CI
	retries: process.env.CI ? 1 : 0,

	// Test reporters
	reporter: [ [ 'html', { open: 'never' } ], 'list' ],

	// Parallelization
	fullyParallel: true,
	workers: process.env.CI ? 1 : undefined,
} );
