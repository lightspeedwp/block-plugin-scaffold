/**
 * Vitest Configuration
 *
 * @see https://vitest.dev/config/
 */

import { defineConfig } from 'vitest/config';

export default defineConfig( {
	test: {
		// Test file patterns
		include: [
			'scripts/__tests__/**/*.test.ts',
			'scripts/__tests__/**/*.test.js',
			'scripts/**/*.test.ts',
			'scripts/**/*.test.js',
		],

		// Files to ignore
		exclude: [
			'node_modules',
			'dist',
			'build',
			'vendor',
			'plugin-template',
			'generated-plugins',
			'.dry-run-backup',
		],

		// Use Node environment for tooling/scripts (not jsdom)
		environment: 'node',

		// Setup files
		setupFiles: [ '.github/tests/vitest.setup.js' ],

		// Coverage configuration
		coverage: {
			provider: 'v8',
			include: [
				'scripts/*.js',
				'scripts/*.ts',
				'scripts/**/*.js',
				'scripts/**/*.ts',
			],
			exclude: [
				'scripts/__tests__/**',
				'scripts/mcp/**',
				'node_modules/**',
			],
			reporter: [ 'text', 'text-summary', 'html', 'lcov', 'json' ],
			lines: 80,
			functions: 80,
			branches: 80,
			statements: 80,
		},

		// Globals for test functions
		globals: true,

		// Timeout for tests
		testTimeout: 10000,

		// Verbose output
		reporters: [ 'verbose' ],
	},
} );
