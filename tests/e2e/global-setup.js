/**
 * Global setup for Playwright tests.
 *
 * Handles WordPress login state before tests run.
 * Uses wp-env credentials or environment variables.
 *
 * @see https://playwright.dev/docs/auth
 */

const { chromium } = require('@playwright/test');

const baseURL = process.env.WP_BASE_URL || 'http://localhost:8888';
const username = process.env.WP_ADMIN_USER || 'admin';
const password = process.env.WP_ADMIN_PASSWORD || 'password';

async function globalSetup() {
	// Create a browser instance for login
	const browser = await chromium.launch();
	const context = await browser.newContext();
	const page = await context.newPage();

	try {
		// Navigate to WordPress login page
		await page.goto(`${baseURL}/wp-login.php`);

		// Fill in login credentials
		await page.fill('#user_login', username);
		await page.fill('#user_pass', password);

		// Submit login form
		await page.click('#wp-submit');

		// Wait for redirect to dashboard
		await page.waitForURL(`${baseURL}/wp-admin/`, { timeout: 10000 });

		// Save authentication state for use in tests
		await context.storageState({ path: 'tests/.auth/admin.json' });

		console.log('✅ WordPress login successful');
	} catch (error) {
		console.error('❌ Failed to login to WordPress:', error.message);
		process.exit(1);
	} finally {
		await context.close();
		await browser.close();
	}
}

module.exports = globalSetup;
