/**
 * Vitest setup file for block plugin scaffold.
 *
 * @package
 */
// eslint-env vitest

import { vi, afterEach, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import TestLogger from './test-logger.js';

const __dirname = path.dirname( fileURLToPath( import.meta.url ) );

// Ensure local storage directory for tests
const localStorageDir = path.join(
	__dirname,
	'..',
	'.test-temp',
	'localstorage'
);
fs.mkdirSync( localStorageDir, { recursive: true } );
process.env.LOCAL_STORAGE_DIRECTORY = localStorageDir;
const localStorageFile = path.join( localStorageDir, 'localstorage.json' );
fs.writeFileSync( localStorageFile, '', { flag: 'a' } );
process.env.LOCAL_STORAGE_FILE = localStorageFile;

// Import test logger
const logger = new TestLogger( 'vitest' );

// Log test session start
logger.info( 'Vitest test session started' );

// Mock WordPress dependencies
vi.mock( '@wordpress/i18n', () => ( {
	__: vi.fn( ( text ) => text ),
	_x: vi.fn( ( text ) => text ),
	_n: vi.fn( ( single, plural, number ) =>
		number === 1 ? single : plural
	),
	sprintf: vi.fn( ( format, ...args ) => {
		return format.replace( /%[sdifF%]/g, () => args.shift() );
	} ),
} ) );

// Mock console methods to reduce noise in tests
global.console = {
	...console,
	warn: vi.fn(),
	error: vi.fn(),
	log: vi.fn(),
};

// Set up global test environment
global.wp = {
	i18n: {
		__: vi.fn( ( text ) => text ),
		_x: vi.fn( ( text ) => text ),
		_n: vi.fn( ( single, plural, number ) =>
			number === 1 ? single : plural
		),
		sprintf: vi.fn(),
	},
};

// Mock fetch for API calls
global.fetch = vi.fn( () =>
	Promise.resolve( {
		ok: true,
		json: () => Promise.resolve( {} ),
	} )
);

// Reset mocks after each test
afterEach( () => {
	vi.clearAllMocks();
} );

// Log test completion
afterAll( () => {
	logger.info( 'Vitest test session completed' );
} );

// Export logger for use in tests
global.testLogger = logger;
