/**
 * Playwright configuration for block-plugin-scaffold E2E tests.
 *
 * Uses @wordpress/env for local WordPress environment.
 *
 * @see https://playwright.dev/docs/test-configuration
 * @see https://github.com/WordPress/gutenberg/blob/trunk/packages/e2e-test-utils-playwright/README.md
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/
 */

const { defineConfig, devices } = require('@playwright/test');

const baseURL = process.env.WP_BASE_URL || 'http://localhost:8888';
const username = process.env.WP_ADMIN_USER || 'admin';
const password = process.env.WP_ADMIN_PASSWORD || 'password';

module.exports = defineConfig({
	testDir: './tests/e2e',
	testMatch: '**/*.spec.js',
	fullyParallel: false,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	timeout: 60000,
	expect: {
		timeout: 10000,
	},
	outputDir: './test-results',
	reporter: [
		['html', { outputFolder: './test-results/html' }],
		['json', { outputFile: './test-results/results.json' }],
		['junit', { outputFile: './test-results/junit.xml' }],
		['list'],
	],
	use: {
		baseURL,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
		video: 'retain-on-failure',
		navigationTimeout: 30000,
		actionTimeout: 10000,
		// Credentials for WordPress admin login.
		storageState: 'tests/.auth/admin.json',
	},
	projects: [
		{
			name: 'chromium',
			use: {
				...devices['Desktop Chrome'],
				launchArgs: ['--disable-dev-shm-usage'],
			},
		},
		{
			name: 'firefox',
			use: { ...devices['Desktop Firefox'] },
		},
		{
			name: 'webkit',
			use: { ...devices['Desktop Safari'] },
		},
	],
	webdriverBiDiEnabled: true,
	globalSetup: require.resolve('./tests/e2e/global-setup.js'),
});
