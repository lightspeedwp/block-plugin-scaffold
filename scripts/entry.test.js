/**
 * Plugin entry tests.
 *
 * @package
 */

import { vi } from 'vitest';

describe('Entry point', () => {
	beforeEach(() => {
		vi.resetModules();
		vi.clearAllMocks();
	});

	it('registers every block export', () => {
		require('../plugin-template/src/index');

		expect(global.wp.blocks.registerBlockType).toHaveBeenCalledTimes(3);
	});
});
