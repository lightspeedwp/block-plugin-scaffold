/**
 * Vitest configuration for {{name}} plugin.
 *
 * Unit tests for client-side code (blocks, scripts, components, hooks, utils).
 * Recommended packages:
 * - @vitest/ui: Interactive test UI
 * - @vitest/coverage-v8: Code coverage (v8 engine)
 * - @vitejs/plugin-react-swc: Fast JSX/TSX transpilation
 * - @testing-library/react: React component testing utilities
 * - @testing-library/dom: DOM testing utilities
 * - @testing-library/jest-dom: Custom DOM matchers
 * - jsdom: DOM implementation for Node.js
 * - vi: Vitest's mocking utilities (via vitest package)
 *
 * @see https://vitest.dev/
 * @see https://wordpress.org/gutenberg/ for block development
 * @see https://github.com/testing-library/react for component testing
 */

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';

export default defineConfig( {
	plugins: [
		react( {
			// Block source uses JSX in .js files, as @wordpress/scripts allows.
			// SWC provides faster transpilation than Babel.
			parserConfig: ( id ) =>
				/\.[cm]?jsx?$/.test( id )
					? { syntax: 'ecmascript', jsx: true }
					: undefined,
		} ),
	],
	test: {
		// Use jsdom for DOM simulation in Node.js environment
		environment: 'jsdom',

		// Don't use global test/describe/expect (requires explicit imports)
		globals: false,

		// Test file patterns - matches {{name}} plugin convention
		include: [ 'test/unit/**/*.test.{js,jsx}' ],

		// Restore mocked modules and mocks after each test
		restoreMocks: true,

		// Setup file runs before all tests
		setupFiles: [ './test/unit/setup.js' ],

		// Code coverage configuration
		coverage: {
			enabled: true,
			provider: 'v8',
			include: [ 'src/**/*.{js,jsx}' ],
			exclude: [
				'src/**/*.d.ts',
				'src/**/*.stories.jsx',
				'src/blocks/**/block.json',
			],
			reporter: [ 'text', 'text-summary', 'lcovonly' ],
			reportOnFailure: true,
			// Enforce coverage thresholds to ensure test quality
			thresholds: {
				branches: 70,
				statements: 80,
				functions: 80,
				lines: 80,
			},
		},

		// Test reporters
		reporters: [ 'default' ],

		// Watch mode settings
		watch: false,

		// Silence console output unless tests fail
		silent: false,

		// Test timeout (in ms)
		testTimeout: 10000,

		// Environment options
		environmentOptions: {
			jsdom: {
				// Enable APIs needed by WordPress blocks
				// (e.g., localStorage, sessionStorage, fetch)
				resources: 'usable',
			},
		},
	},
} );
