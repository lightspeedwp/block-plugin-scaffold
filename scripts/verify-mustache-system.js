#!/usr/bin/env node
/**
 * Verify that the mustache variable scanning system is complete and working correctly.
 *
 * Checks:
 * - scan-core.js exists in this scaffold
 * - registry-diff.js exists and is properly configured
 * - All 5 npm scripts are defined in package.json
 * - Registry is in sync with actual file usage (--ci-fail mode)
 * - Expected documentation exists
 *
 * Usage:
 *   node scripts/verify-mustache-system.js
 *   node scripts/verify-mustache-system.js --verbose
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const CHECKS = [];

/**
 * Add a check result to the list
 */
function addCheck(name, passed, details = '') {
	CHECKS.push({ name, passed, details });
}

/**
 * Run all verification checks
 */
function runChecks() {
	console.log('🔍 Verifying Mustache Variable Scanning System\n');

	// Check 1: scan-core.js exists
	const scanCorePath = path.join(ROOT_DIR, 'scripts', 'utils', 'scan-core.js');
	addCheck(
		'scan-core.js exists',
		fs.existsSync(scanCorePath),
		scanCorePath
	);

	// Check 2: registry-diff.js exists
	const registryDiffPath = path.join(ROOT_DIR, 'scripts', 'utils', 'registry-diff.js');
	addCheck(
		'registry-diff.js exists',
		fs.existsSync(registryDiffPath),
		registryDiffPath
	);

	// Check 3: scan-mustache-variables.js imports from scan-core
	const scanCliPath = path.join(ROOT_DIR, 'scripts', 'scan-mustache-variables.js');
	const scanCliContent = fs.readFileSync(scanCliPath, 'utf8');
	addCheck(
		'scan-mustache-variables.js imports scan-core.js',
		scanCliContent.includes("require('./utils/scan-core')"),
		'Should import from scan-core module'
	);

	// Check 4: scan-mustache-variables.js imports registry-diff
	addCheck(
		'scan-mustache-variables.js imports registry-diff.js',
		scanCliContent.includes("require('./utils/registry-diff')"),
		'Should import diff utilities'
	);

	// Check 5: package.json has all 5 npm scripts
	const packageJsonPath = path.join(ROOT_DIR, 'package.json');
	let pkg = {};
	try {
		pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
	} catch (e) {
		addCheck('package.json is valid JSON', false, e.message);
		return reportResults();
	}

	const requiredScripts = [
		'scan:mustache:registry',
		'scan:mustache:validate',
		'scan:mustache:fixtures',
		'scan:mustache:json',
		'scan:mustache:ci',
	];

	const hasAllScripts = requiredScripts.every(script => script in pkg.scripts || {});
	addCheck(
		'All 5 mustache npm scripts defined',
		hasAllScripts,
		`Found: ${Object.keys(pkg.scripts || {}).filter(s => s.includes('mustache')).join(', ') || 'none'}`
	);

	// Check 6: registry.json exists
	const registryPath = path.join(ROOT_DIR, 'scripts', 'mustache-variables-registry.json');
	addCheck(
		'mustache-variables-registry.json exists',
		fs.existsSync(registryPath),
		registryPath
	);

	// Check 7: registry structure is valid
	let registry = {};
	if (fs.existsSync(registryPath)) {
		try {
			registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
			const hasValidStructure = registry.variables && registry.summary;
			addCheck(
				'Registry has valid structure',
				hasValidStructure,
				`Variables: ${Object.keys(registry.variables || {}).length}, Summary: ${JSON.stringify(registry.summary || {})}`
			);
		} catch (e) {
			addCheck('Registry is valid JSON', false, e.message);
		}
	}

	// Check 8: Registry is in sync with files (CI mode)
	const result = spawnSync('node', [
		path.join(ROOT_DIR, 'scripts', 'scan-mustache-variables.js'),
		'--ci-fail'
	], { cwd: ROOT_DIR });

	addCheck(
		'Registry is in sync with files (--ci-fail)',
		result.status === 0,
		result.status === 0 ? 'Registry matches discovered variables' : 'Registry out of sync'
	);

	// Check 9: docs exist
	const docsPath = path.join(ROOT_DIR, 'docs', 'QUICK-START.md');
	addCheck(
		'Documentation exists',
		fs.existsSync(docsPath),
		docsPath
	);

	reportResults();
}

/**
 * Report verification results
 */
function reportResults() {
	const passed = CHECKS.filter(c => c.passed).length;
	const total = CHECKS.length;

	console.log('📋 Results:\n');
	CHECKS.forEach((check, index) => {
		const icon = check.passed ? '✅' : '❌';
		const details = check.details ? ` (${check.details})` : '';
		console.log(`${icon} ${check.name}${details}`);
	});

	console.log(`\n${passed}/${total} checks passed`);

	if (passed === total) {
		console.log('\n✨ Mustache variable scanning system is complete and ready!');
		process.exit(0);
	} else {
		console.log('\n⚠️  Some checks failed. Please review and fix above items.');
		process.exit(1);
	}
}

if (require.main === module) {
	runChecks();
}

module.exports = {
	runChecks,
};
