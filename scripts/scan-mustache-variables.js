#!/usr/bin/env node
/**
 * CLI for scanning mustache variables and updating the registry/fixtures.
 *
 * Usage:
 *   node scripts/scan-mustache-variables.js --update-registry
 *   node scripts/scan-mustache-variables.js --fix-fixtures
 *   node scripts/scan-mustache-variables.js --json
 *   node scripts/scan-mustache-variables.js --validate <configPath>
 *   node scripts/scan-mustache-variables.js --ci-fail
 *
 * This script provides mustache variable discovery and registry management
 * for the block plugin scaffold. It discovers all {{variable}} placeholders
 * in template files and maintains a registry tracking usage, types, and formats.
 */

const fs = require('fs');
const path = require('path');
const {
	buildRegistry,
	sortVariablesAlphabetically,
	flattenConfig,
	isDerivedVariable,
} = require('./utils/scan-core');
const { compareRegistries, formatDiffReport, saveDiffReport } = require('./utils/registry-diff');

const ROOT_DIR = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(__dirname, 'mustache-variables-registry.json');
const FIXTURE_PATH = path.join(__dirname, 'fixtures', 'mustache-variables-registry.example.json');

// Plugin-specific scan directories (customize per plugin structure)
const PLUGIN_SCAN_DIRS = [
	'.',
	'plugin-template',
	'includes',
	'src',
	'.github',
	'docs',
];

/**
 * Update the mustache variables registry from discovered files.
 *
 * Loads the existing registry, discovers variables in current files,
 * compares them, and writes the updated registry with change reporting.
 */
function updateRegistry() {
	// Load old registry for comparison
	let oldRegistry = { variables: {} };
	if (fs.existsSync(REGISTRY_PATH)) {
		try {
			oldRegistry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
		} catch (e) {
			// Ignore parse errors
		}
	}

	// Build registry from current files
	const { results } = buildRegistry({
		directories: PLUGIN_SCAN_DIRS,
		rootDir: ROOT_DIR,
	});

	const sorted = sortVariablesAlphabetically(results.variables);
	const newRegistry = { summary: results.summary, variables: sorted };

	// Compare and generate diff report
	const diff = compareRegistries(oldRegistry, newRegistry);

	// Write updated registry
	fs.writeFileSync(
		REGISTRY_PATH,
		JSON.stringify(newRegistry, null, 2) + '\n'
	);

	// Output changes
	if (diff.summary.totalChanges > 0) {
		console.log('\n' + formatDiffReport(diff));

		// Save dated report
		const reportPath = saveDiffReport(diff);
		console.log(`\n✅ Change report saved to: ${reportPath}\n`);
	}

	console.log(`✅ Updated mustache registry: ${REGISTRY_PATH}`);
	console.log(`📊 Summary:`);
	console.log(`   Total files scanned: ${results.summary.totalFiles}`);
	console.log(`   Files with variables: ${results.summary.filesWithVariables}`);
	console.log(`   Unique variables: ${results.summary.uniqueVariables}`);
	console.log(`   Total occurrences: ${results.summary.totalOccurrences}`);

	// Report discrepancies
	if (results.missingInRegistry && results.missingInRegistry.length > 0) {
		console.warn(`\n⚠️  ${results.missingInRegistry.length} variable(s) found in files but missing from registry:`);
		results.missingInRegistry.forEach(v => console.warn(`    - ${v}`));
	}
	if (results.unusedInFiles && results.unusedInFiles.length > 0) {
		console.warn(`\n⚠️  ${results.unusedInFiles.length} variable(s) in registry not found in any file:`);
		results.unusedInFiles.forEach(v => console.warn(`    - ${v}`));
	}
}

/**
 * Update the fixtures file with current discovered variables.
 *
 * Useful for version control and testing.
 */
function fixFixtures() {
	const fixturesDir = path.join(__dirname, 'fixtures');
	if (!fs.existsSync(fixturesDir)) {
		fs.mkdirSync(fixturesDir, { recursive: true });
	}

	const { results } = buildRegistry({
		directories: PLUGIN_SCAN_DIRS,
		rootDir: ROOT_DIR,
	});

	const sorted = sortVariablesAlphabetically(results.variables);
	fs.writeFileSync(
		FIXTURE_PATH,
		JSON.stringify({ summary: results.summary, variables: sorted }, null, 2) + '\n'
	);

	console.log(`✅ Updated mustache registry fixture: ${FIXTURE_PATH}`);
}

/**
 * Output registry as JSON to stdout (for piping to other tools).
 */
function outputJson() {
	const { results } = buildRegistry({
		directories: PLUGIN_SCAN_DIRS,
		rootDir: ROOT_DIR,
	});

	const sorted = sortVariablesAlphabetically(results.variables);
	console.log(
		JSON.stringify({ summary: results.summary, variables: sorted }, null, 2)
	);
}

/**
 * Validate a config file against discovered mustache variables.
 *
 * @param {string} configPath - Path to config file to validate
 */
function validateConfig(configPath) {
	let config;
	try {
		config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
	} catch (error) {
		console.error(`❌ Unable to parse config at ${configPath}: ${error.message}`);
		process.exit(1);
	}

	const { results } = buildRegistry({
		directories: PLUGIN_SCAN_DIRS,
		rootDir: ROOT_DIR,
	});

	const flatConfig = flattenConfig(config);
	const configKeys = new Set(Object.keys(flatConfig));
	const discoveredVars = new Set(Object.keys(results.variables));

	const missing = [];
	const extra = [];

	// Find variables used in files but not in config
	for (const varName of discoveredVars) {
		if (!configKeys.has(varName) && !isDerivedVariable(varName)) {
			missing.push(varName);
		}
	}

	// Find config keys not used in any file
	for (const key of configKeys) {
		if (
			!discoveredVars.has(key) &&
			!key.startsWith('_') &&
			key !== 'design_system' &&
			key !== 'theme_structure' &&
			key !== 'features' &&
			key !== 'content'
		) {
			extra.push(key);
		}
	}

	// Report results
	if (missing.length > 0) {
		console.error(`❌ Missing variables from config: ${missing.join(', ')}`);
	}

	if (extra.length > 0) {
		console.error(`⚠️  Unused values in config: ${extra.join(', ')}`);
	}

	if (missing.length > 0 || extra.length > 0) {
		process.exitCode = 1;
		return;
	}

	console.log('✅ Configuration is in sync with the mustache registry.');
}

/**
 * CI validation mode: fail if registry is out of sync with actual files.
 *
 * Used in CI/CD to ensure registry is kept up-to-date.
 */
function validateRegistry() {
	const { results } = buildRegistry({
		directories: PLUGIN_SCAN_DIRS,
		rootDir: ROOT_DIR,
	});

	const issues = [];

	if (results.missingInRegistry && results.missingInRegistry.length > 0) {
		issues.push(`${results.missingInRegistry.length} variable(s) in files not in registry`);
	}

	if (results.unusedInFiles && results.unusedInFiles.length > 0) {
		issues.push(`${results.unusedInFiles.length} variable(s) in registry not in files`);
	}

	if (issues.length > 0) {
		console.error('❌ Registry validation failed:');
		issues.forEach(issue => console.error(`   - ${issue}`));
		console.error('\nTo fix, run: node scripts/scan-mustache-variables.js --update-registry');
		process.exit(1);
	}

	console.log('✅ Registry is in sync with discovered variables');
}

/**
 * Display registry summary to console.
 */
function displaySummary() {
	const { results, sortedVariables } = buildRegistry({
		directories: PLUGIN_SCAN_DIRS,
		rootDir: ROOT_DIR,
	});

	console.log(`\n📋 Mustache Variables Registry Summary\n`);
	console.log(`Scanned ${results.summary.totalFiles} template file(s) across ${PLUGIN_SCAN_DIRS.length} directories.`);
	console.log(`Discovered ${results.summary.uniqueVariables} unique mustache variable(s) in ${results.summary.filesWithVariables} file(s).`);
	console.log(`Total placeholder occurrences: ${results.summary.totalOccurrences}.\n`);

	if (Object.keys(results.categories).length > 0) {
		console.log('Variables by category:');
		for (const [category, info] of Object.entries(results.categories)) {
			console.log(`   ${category}: ${info.count} variable(s)`);
		}
		console.log();
	}

	if (sortedVariables.length === 0) {
		console.log('No mustache placeholders were detected.');
		return;
	}

	console.log('Top variables by usage:');
	sortedVariables.slice(0, 20).forEach((variable, index) => {
		console.log(
			`   ${index + 1}. {{${variable.name}}} — ${variable.count} occurrence(s) in ${variable.files.length} file(s)`
		);
	});
	console.log();
}

/**
 * Main CLI entry point.
 */
function main() {
	const args = process.argv.slice(2);

	if (args.includes('--update-registry')) {
		updateRegistry();
		return;
	}

	if (args.includes('--fix-fixtures')) {
		fixFixtures();
		return;
	}

	if (args.includes('--json')) {
		outputJson();
		return;
	}

	if (args.includes('--ci-fail')) {
		validateRegistry();
		return;
	}

	const validateIndex = args.indexOf('--validate');
	if (validateIndex !== -1) {
		const configPath = args[validateIndex + 1];
		if (!configPath) {
			console.error('❌ Missing argument for --validate');
			process.exit(1);
		}
		validateConfig(configPath);
		return;
	}

	// Default: display summary
	displaySummary();
}

if (require.main === module) {
	main();
}

module.exports = {
	updateRegistry,
	fixFixtures,
	outputJson,
	validateConfig,
	validateRegistry,
	displaySummary,
	PLUGIN_SCAN_DIRS,
};
