/**
 * Integration test for mustache variable scanning system
 *
 * Tests the full workflow:
 * 1. Create a temporary template file with a new variable
 * 2. Run scan:mustache:registry to discover it
 * 3. Verify registry was updated
 * 4. Run scan:mustache:validate (should pass)
 * 5. Modify registry to remove the new variable
 * 6. Run scan:mustache:validate (should fail)
 * 7. Restore registry
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const TEST_FILE_PATH = path.join(ROOT_DIR, 'test-integration-template.php');
const REGISTRY_PATH = path.join(ROOT_DIR, 'scripts', 'mustache-variables-registry.json');
const REGISTRY_BACKUP_PATH = REGISTRY_PATH + '.backup-integration-test';

describe('Mustache Variable Scanning - Integration Tests', () => {
	beforeAll(() => {
		// Backup the original registry
		if (fs.existsSync(REGISTRY_PATH)) {
			fs.copyFileSync(REGISTRY_PATH, REGISTRY_BACKUP_PATH);
		}
	});

	afterAll(() => {
		// Clean up test file
		if (fs.existsSync(TEST_FILE_PATH)) {
			fs.unlinkSync(TEST_FILE_PATH);
		}

		// Restore the original registry
		if (fs.existsSync(REGISTRY_BACKUP_PATH)) {
			fs.copyFileSync(REGISTRY_BACKUP_PATH, REGISTRY_PATH);
			fs.unlinkSync(REGISTRY_BACKUP_PATH);
		}
	});

	it('should discover new variables in template files', () => {
		// Delete test file if it exists from a prior run
		if (fs.existsSync(TEST_FILE_PATH)) {
			fs.unlinkSync(TEST_FILE_PATH);
		}

		// Create a test file with a new variable
		const testContent = `<?php
// Test file for integration testing
echo 'Hello, {{integration_test_var}}!';
?>`;

		fs.writeFileSync(TEST_FILE_PATH, testContent, 'utf8');

		// Run the scan
		const result = spawnSync('node', [
			path.join(ROOT_DIR, 'scripts', 'scan-mustache-variables.js'),
			'--update-registry',
		], { cwd: ROOT_DIR });

		expect(result.status).toBe(0);

		// Verify registry was updated and contains the new variable
		const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
		expect(registry.variables).toHaveProperty('integration_test_var');
		expect(registry.variables.integration_test_var.count).toBeGreaterThanOrEqual(1);
	});

	it('should pass validation when registry is in sync', () => {
		// Run validation - should pass
		const result = spawnSync('node', [
			path.join(ROOT_DIR, 'scripts', 'scan-mustache-variables.js'),
			'--ci-fail',
		], { cwd: ROOT_DIR });

		expect(result.status).toBe(0);
		expect(result.stdout.toString()).toContain('in sync');
	});

	it('should fail validation when registry is out of sync', () => {
		// Corrupt the registry by removing the test variable
		const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
		delete registry.variables.integration_test_var;
		fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n', 'utf8');

		// Run validation - should fail
		const result = spawnSync('node', [
			path.join(ROOT_DIR, 'scripts', 'scan-mustache-variables.js'),
			'--ci-fail',
		], { cwd: ROOT_DIR });

		expect(result.status).toBe(1);
		expect(result.stderr.toString()).toContain('failed');
	});

	it('should regenerate registry correctly', () => {
		// Restore and re-scan
		const result = spawnSync('node', [
			path.join(ROOT_DIR, 'scripts', 'scan-mustache-variables.js'),
			'--update-registry',
		], { cwd: ROOT_DIR });

		expect(result.status).toBe(0);

		// Verify registry is restored
		const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
		expect(registry.variables).toHaveProperty('integration_test_var');

		// Final validation - should pass
		const validateResult = spawnSync('node', [
			path.join(ROOT_DIR, 'scripts', 'scan-mustache-variables.js'),
			'--ci-fail',
		], { cwd: ROOT_DIR });

		expect(validateResult.status).toBe(0);
	});
});
